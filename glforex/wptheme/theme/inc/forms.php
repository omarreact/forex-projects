<?php
/** Forms: fields come from Site Panel > Forms. An enquiry is stored first, then emailed, so none gets lost. */
defined('ABSPATH') || exit;

add_action('init', function () {
    register_post_type('glf_enquiry', ['label' => 'Enquiries', 'public' => false, 'show_ui' => false, 'can_export' => true, 'supports' => ['title'], 'capability_type' => 'post', 'map_meta_cap' => true]);
});

function glf_find_form($id) {
    foreach (glf_get('forms.list') as $form) if ($form['id'] === $id) return $form;
    return null;
}

/** HTML of a form. */
function glf_form($id) {
    $form = glf_find_form($id);
    if (!$form) return current_user_can('edit_pages') ? '<p class="font-semibold text-error">This form no longer exists. Choose another one in Site Panel &gt; Forms.</p>' : '';
    $bf = 'bf-' . esc_attr($id);
    $error = fn($key) => '<p id="' . $key . '-err" aria-live="polite" class="min-h-[1.1em] text-[13px] text-error"></p>';
    ob_start(); ?>
<form id="<?php echo $bf; ?>" novalidate method="post" action="<?php echo esc_url(rest_url('glf/v1/form')); ?>" data-form="<?php echo esc_attr($id); ?>" data-ok="<?php echo esc_attr($form['ok']); ?>" data-bad="<?php echo esc_attr($form['bad']); ?>" class="bg-white p-[clamp(1.5rem,3vw,2.5rem)]">
      <div class="grid grid-cols-2 gap-y-4 gap-x-5 max-sm:grid-cols-[1fr]">
      <?php foreach ($form['fields'] as $field) :
          $key = $bf . '-' . esc_attr($field['name']);
          $rest = 'id="' . $key . '" name="' . esc_attr($field['name']) . '"' . ($field['required'] ? ' required' : '') . ($field['auto'] ? ' autocomplete="' . esc_attr($field['auto']) . '"' : '') . " aria-describedby=\"$key-err\"";
      ?>
        <div class="flex <?php if ($field['wide']) echo 'col-span-full '; ?>flex-col gap-[.35rem]">
          <label for="<?php echo $key; ?>" class="mb-1.25 text-menu font-semibold text-midnight"><?php echo glf_text($field['label']); ?> <?php echo $field['required'] ? '<span aria-hidden="true" class="text-cobalt">*</span>' : '<span class="text-[13px] font-normal text-slate">' . glf_word('(optional)', true) . '</span>'; ?></label>
          <?php if ($field['type'] === 'select') : ?>
          <select <?php echo $rest; ?> class="field">
            <option value="" class="px-[.1em] pb-[.05em]"><?php echo glf_word('Choose one', true); ?></option>
            <?php foreach ($field['options'] as $option) if (trim($option) !== '') echo '<option class="px-[.1em] pb-[.05em]">' . esc_html($option) . '</option>'; ?>
          </select>
          <?php elseif ($field['type'] === 'textarea') : ?>
          <textarea <?php echo $rest; ?> rows="5" class="field min-h-35"></textarea>
          <?php else : ?>
          <input <?php echo $rest; ?> type="<?php echo esc_attr($field['type']); ?>" class="field">
          <?php endif; ?>
          <?php echo $error($key); ?>
        </div>
      <?php endforeach; ?>
      </div>
      <input type="checkbox" name="botcheck" tabindex="-1" aria-hidden="true" class="absolute left-[-9999px] size-0.25 leading-[normal] opacity-0">
      <?php if ($form['consent']) : ?>
      <div class="flex mt-5 items-start gap-[.6rem]">
        <input type="checkbox" id="<?php echo $bf; ?>-consent" name="consent" required aria-describedby="<?php echo $bf; ?>-consent-err" class="mt-[.15rem] size-6 shrink-0 leading-[normal] accent-cobalt">
        <label for="<?php echo $bf; ?>-consent" class="mb-1.25 text-[.875rem] leading-[1.5] text-slate"><?php echo glf_linked($form['consent']); ?></label>
      </div>
      <?php echo $error("$bf-consent"); ?>
      <?php endif; ?>
      <button type="submit" class="mt-3 min-h-12 rounded-sm bg-cobalt px-6 py-[.8rem] font-semibold text-white cursor-pointer hover:[filter:brightness(1.07)]"><?php echo glf_text($form['button']); ?></button>
      <p role="status" aria-live="polite" data-status class="mt-[.9rem] text-menu text-midnight bad:text-error good:font-semibold good:text-green"></p>
    </form><?php
    return ob_get_clean();
}

/* ---------- Receiving ---------- */
add_action('rest_api_init', function () {
    register_rest_route('glf/v1', '/form', ['methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'glf_receive']);
});

function glf_receive(WP_REST_Request $request) {
    $data = (array) $request->get_json_params();
    $form = glf_find_form(sanitize_key($data['form'] ?? ''));
    $fail = fn($message, $code = 400) => new WP_REST_Response(['sent' => false, 'message' => $message], $code);
    if (!$form) return $fail('Unknown form.', 404);
    // Robots fill in the form at once; people need a moment
    if ((int) ($data['wait'] ?? 0) < 1500) return $fail(glf_word('Please wait a moment and try again.'));

    // At most 6 messages in 10 minutes from one address. The address itself is not stored.
    $key = 'glf_form_' . substr(wp_hash((string) ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 20);
    $count = (int) get_transient($key);
    if ($count >= 6) return $fail(glf_word('Too many messages. Please try again later.'), 429);

    $lines = [];
    $reply = $who = '';
    foreach ($form['fields'] as $field) {
        $raw = $data[$field['name']] ?? '';
        $value = is_scalar($raw) ? mb_substr(trim($field['type'] === 'textarea' ? sanitize_textarea_field((string) $raw) : sanitize_text_field((string) $raw)), 0, $field['type'] === 'textarea' ? 5000 : 300) : '';
        if ($field['required'] && $value === '') return $fail(wp_strip_all_tags($field['label']) . ' ' . glf_word('is required.'));
        if ($field['type'] === 'email' && $value !== '') {
            if (!is_email($value)) return $fail(glf_word('Enter a valid email address.'));
            $reply = $reply ?: $value;
        }
        if ($field['type'] === 'select' && $value !== '' && !in_array($value, $field['options'], true)) return $fail(glf_word('Please choose one of the options.'));
        if (!$who && $field['type'] === 'text') $who = $value;
        $lines[] = [wp_strip_all_tags($field['label']), $value];
    }
    if ($form['consent'] && empty($data['consent'])) return $fail(glf_word('Please tick the box to continue.'));
    set_transient($key, $count + 1, 10 * MINUTE_IN_SECONDS);

    $page = mb_substr(sanitize_text_field((string) ($data['page'] ?? '')), 0, 200);
    $id = wp_insert_post(wp_slash(['post_type' => 'glf_enquiry', 'post_status' => 'private', 'post_title' => $who ?: ($reply ?: 'Enquiry')]), true);
    if (is_wp_error($id)) return $fail($form['bad'], 500);
    update_post_meta($id, '_glf_enquiry', wp_slash(['form' => $form['name'], 'lines' => $lines, 'page' => $page, 'email' => $reply]));
    update_post_meta($id, '_glf_new', 1);

    $body = implode("\n\n", array_map(fn($line) => $line[0] . (str_ends_with($line[0], "?") ? "\n" : ":\n") . ($line[1] !== '' ? $line[1] : '-'), $lines)) . "\n\n" . glf_word('Sent from') . ': ' . home_url($page) . "\n" . glf_word('All enquiries') . ': ' . admin_url('admin.php?page=glf-panel#enquiries');
    $sent = wp_mail(glf_mail_to(), $form['subject'], $body, $reply ? ['Reply-To: ' . $reply] : []);
    update_post_meta($id, '_glf_mailed', $sent ? 1 : 0);
    return ['sent' => true];
}

/* ---------- Email ---------- */
function glf_mail_to() {
    return array_filter(array_map('trim', explode(',', (string) glf_get('forms.to')))) ?: [get_option('admin_email')];
}
add_filter('wp_mail_from', fn($from) => is_email(glf_get('forms.from_email')) ?: $from);
add_filter('wp_mail_from_name', fn($name) => glf_get('forms.from_name') ?: ($name === 'WordPress' ? get_bloginfo('name') : $name));

/** The mail password is stored encrypted with the keys of this WordPress and never sent to the browser. */
function glf_secret($value = null) {
    $key = hash('sha256', wp_salt('auth'), true);
    if ($value !== null) {
        if ($value === '') return delete_option('glf_mail_secret');
        $iv = random_bytes(16);
        return update_option('glf_mail_secret', base64_encode($iv . openssl_encrypt($value, 'aes-256-ctr', $key, OPENSSL_RAW_DATA, $iv)), false);
    }
    $raw = base64_decode((string) get_option('glf_mail_secret', ''), true);
    return $raw && strlen($raw) > 16 ? (string) openssl_decrypt(substr($raw, 16), 'aes-256-ctr', $key, OPENSSL_RAW_DATA, substr($raw, 0, 16)) : '';
}

add_action('phpmailer_init', function ($mailer) {
    $smtp = glf_get('forms.smtp');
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
        $mailer->Password = glf_secret();
    }
});
