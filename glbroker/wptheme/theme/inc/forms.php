<?php
/** Forms: fields come from Site Panel > Forms. An enquiry is stored first, then emailed, so none gets lost. */
defined('ABSPATH') || exit;

add_action('init', function () {
    register_post_type('glb_enquiry', ['label' => 'Enquiries', 'public' => false, 'show_ui' => false, 'can_export' => true, 'supports' => ['title'], 'capability_type' => 'post', 'map_meta_cap' => true]);
});

function glb_find_form($id) {
    foreach (glb_get('forms.list') as $form) if ($form['id'] === $id) return $form;
    return null;
}

/** HTML of a form. */
function glb_form($id) {
    $form = glb_find_form($id);
    if (!$form) return current_user_can('edit_pages') ? '<p>This form no longer exists. Choose another one in Site Panel &gt; Forms.</p>' : '';
    $bf = 'bf-' . esc_attr($id);
    $error = fn($key) => '<p class="bf-err" id="' . $key . '-err" aria-live="polite"></p>';
    ob_start(); ?>
<form class="bf-form" id="<?php echo $bf; ?>" novalidate method="post" action="<?php echo esc_url(rest_url('glb/v1/form')); ?>" data-form="<?php echo esc_attr($id); ?>" data-ok="<?php echo esc_attr($form['ok']); ?>" data-bad="<?php echo esc_attr($form['bad']); ?>"><div class="bf-grid">
    <?php foreach ($form['fields'] as $field) :
        $key = $bf . '-' . esc_attr($field['name']);
        $rest = 'id="' . $key . '" name="' . esc_attr($field['name']) . '"' . ($field['required'] ? ' required' : '') . ($field['auto'] ? ' autocomplete="' . esc_attr($field['auto']) . '"' : '') . " aria-describedby=\"$key-err\"";
    ?>
    <div class="bf-field<?php if ($field['wide']) echo ' bf-wide'; ?>"><label for="<?php echo $key; ?>"><?php echo glb_text($field['label']); ?> <?php echo $field['required'] ? '<span class="bf-req" aria-hidden="true">*</span>' : '<span class="bf-opt">' . glb_word('(optional)', true) . '</span>'; ?></label>
      <?php if ($field['type'] === 'select') : ?><select <?php echo $rest; ?>><option value=""><?php echo glb_word('Choose one', true); ?></option><?php foreach ($field['options'] as $option) if (trim($option) !== '') echo '<option>' . esc_html($option) . '</option>'; ?></select>
      <?php elseif ($field['type'] === 'textarea') : ?><textarea <?php echo $rest; ?> rows="5"></textarea>
      <?php else : ?><input <?php echo $rest; ?> type="<?php echo esc_attr($field['type']); ?>"><?php endif; ?>
      <?php echo $error($key); ?></div>
    <?php endforeach; ?>
  </div><input type="checkbox" name="botcheck" class="bf-hp" tabindex="-1" aria-hidden="true">
  <?php if ($form['consent']) : ?><div class="bf-consent"><input type="checkbox" id="<?php echo $bf; ?>-consent" name="consent" required aria-describedby="<?php echo $bf; ?>-consent-err"><label for="<?php echo $bf; ?>-consent"><?php echo glb_linked($form['consent']); ?></label></div><?php echo $error("$bf-consent"); ?><?php endif; ?>
  <button type="submit" class="bf-submit"><?php echo glb_text($form['button']); ?></button><p class="bf-status" role="status" aria-live="polite"></p></form><?php
    return ob_get_clean();
}

/* ---------- Receiving ---------- */
add_action('rest_api_init', function () {
    register_rest_route('glb/v1', '/form', ['methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'glb_receive']);
});

function glb_receive(WP_REST_Request $request) {
    $data = (array) $request->get_json_params();
    $form = glb_find_form(sanitize_key($data['form'] ?? ''));
    $fail = fn($message, $code = 400) => new WP_REST_Response(['sent' => false, 'message' => $message], $code);
    if (!$form) return $fail('Unknown form.', 404);
    // Robots fill in the form at once; people need a moment
    if ((int) ($data['wait'] ?? 0) < 1500) return $fail(glb_word('Please wait a moment and try again.'));

    // At most 6 messages in 10 minutes from one address. The address itself is not stored.
    $key = 'glb_form_' . substr(wp_hash((string) ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 20);
    $count = (int) get_transient($key);
    if ($count >= 6) return $fail(glb_word('Too many messages. Please try again later.'), 429);

    $lines = [];
    $reply = $who = '';
    foreach ($form['fields'] as $field) {
        $raw = $data[$field['name']] ?? '';
        $value = is_scalar($raw) ? mb_substr(trim($field['type'] === 'textarea' ? sanitize_textarea_field((string) $raw) : sanitize_text_field((string) $raw)), 0, $field['type'] === 'textarea' ? 5000 : 300) : '';
        if ($field['required'] && $value === '') return $fail(wp_strip_all_tags($field['label']) . ' ' . glb_word('is required.'));
        if ($field['type'] === 'email' && $value !== '') {
            if (!is_email($value)) return $fail(glb_word('Enter a valid email address.'));
            $reply = $reply ?: $value;
        }
        if ($field['type'] === 'select' && $value !== '' && !in_array($value, $field['options'], true)) return $fail(glb_word('Please choose one of the options.'));
        if (!$who && $field['type'] === 'text') $who = $value;
        $lines[] = [wp_strip_all_tags($field['label']), $value];
    }
    if ($form['consent'] && empty($data['consent'])) return $fail(glb_word('Please tick the box to continue.'));
    set_transient($key, $count + 1, 10 * MINUTE_IN_SECONDS);

    $page = mb_substr(sanitize_text_field((string) ($data['page'] ?? '')), 0, 200);
    $id = wp_insert_post(wp_slash(['post_type' => 'glb_enquiry', 'post_status' => 'private', 'post_title' => $who ?: ($reply ?: 'Enquiry')]), true);
    if (is_wp_error($id)) return $fail($form['bad'], 500);
    update_post_meta($id, '_glb_enquiry', wp_slash(['form' => $form['name'], 'lines' => $lines, 'page' => $page, 'email' => $reply]));
    update_post_meta($id, '_glb_new', 1);

    $body = implode("\n\n", array_map(fn($line) => $line[0] . (str_ends_with($line[0], "?") ? "\n" : ":\n") . ($line[1] !== '' ? $line[1] : '-'), $lines)) . "\n\n" . glb_word('Sent from') . ': ' . home_url($page) . "\n" . glb_word('All enquiries') . ': ' . admin_url('admin.php?page=glb-panel#enquiries');
    $sent = wp_mail(glb_mail_to(), $form['subject'], $body, $reply ? ['Reply-To: ' . $reply] : []);
    update_post_meta($id, '_glb_mailed', $sent ? 1 : 0);
    return ['sent' => true];
}

/* ---------- Email ---------- */
function glb_mail_to() {
    return array_filter(array_map('trim', explode(',', (string) glb_get('forms.to')))) ?: [get_option('admin_email')];
}
add_filter('wp_mail_from', fn($from) => is_email(glb_get('forms.from_email')) ?: $from);
add_filter('wp_mail_from_name', fn($name) => glb_get('forms.from_name') ?: ($name === 'WordPress' ? get_bloginfo('name') : $name));

/** The mail password is stored encrypted with the keys of this WordPress and never sent to the browser. */
function glb_secret($value = null) {
    $key = hash('sha256', wp_salt('auth'), true);
    if ($value !== null) {
        if ($value === '') return delete_option('glb_mail_secret');
        $iv = random_bytes(16);
        return update_option('glb_mail_secret', base64_encode($iv . openssl_encrypt($value, 'aes-256-ctr', $key, OPENSSL_RAW_DATA, $iv)), false);
    }
    $raw = base64_decode((string) get_option('glb_mail_secret', ''), true);
    return $raw && strlen($raw) > 16 ? (string) openssl_decrypt(substr($raw, 16), 'aes-256-ctr', $key, OPENSSL_RAW_DATA, substr($raw, 0, 16)) : '';
}

add_action('phpmailer_init', function ($mailer) {
    $smtp = glb_get('forms.smtp');
    if (!$smtp['on'] || !$smtp['host']) return;
    $mailer->isSMTP();
    $mailer->Host = $smtp['host'];
    $mailer->Port = (int) $smtp['port'];
    $mailer->SMTPSecure = in_array($smtp['secure'], ['tls', 'ssl'], true) ? $smtp['secure'] : '';
    $mailer->SMTPAutoTLS = $smtp['secure'] !== 'none';
    $mailer->Timeout = 15;
    if ($smtp['user']) {
        $mailer->SMTPAuth = true;
        $mailer->Username = $smtp['user'];
        $mailer->Password = glb_secret();
    }
});
