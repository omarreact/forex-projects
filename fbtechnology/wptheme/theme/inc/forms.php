<?php
/** Forms: fields come from Site Panel > Forms. An enquiry is stored first, then emailed, so none gets lost. */
defined('ABSPATH') || exit;

add_action('init', function () {
    register_post_type('fbt_enquiry', ['label' => 'Enquiries', 'public' => false, 'show_ui' => false, 'can_export' => true, 'supports' => ['title'], 'capability_type' => 'post', 'map_meta_cap' => true]);
});

function fbt_find_form($id) {
    foreach (fbt_get('forms.list') as $form) if ($form['id'] === $id) return $form;
    return null;
}

/** HTML of a form. */
function fbt_form($id) {
    $form = fbt_find_form($id);
    if (!$form) return current_user_can('edit_pages') ? '<p class="font-semibold text-error">This form no longer exists. Choose another one in Site Panel &gt; Forms.</p>' : '';
    $box = 'w-full rounded-md border border-slate bg-white px-3.5 py-2.5 text-base text-navy aria-invalid:border-error aria-invalid:inset-ring aria-invalid:inset-ring-error';
    ob_start(); ?>
<form class="rounded-xl border border-line bg-white p-[clamp(1.25rem,3vw,2.5rem)]" novalidate method="post" action="<?php echo esc_url(rest_url('fbt/v1/form')); ?>" data-form="<?php echo esc_attr($id); ?>" data-ok="<?php echo esc_attr($form['ok']); ?>" data-bad="<?php echo esc_attr($form['bad']); ?>">
      <div class="grid gap-x-5 gap-y-2.5 sm:grid-cols-2">
      <?php foreach ($form['fields'] as $field) :
          $key = esc_attr("$id-{$field['name']}");
          $rest = 'class="' . $box . ($field['type'] === 'textarea' ? ' min-h-35 resize-y' : ' min-h-12') . '"' . ($field['required'] ? ' required' : '') . ($field['auto'] ? ' autocomplete="' . esc_attr($field['auto']) . '"' : '') . " aria-describedby=\"$key-error\"";
          $name = esc_attr($field['name']);
      ?>
        <div class="grid content-start gap-2.5<?php if ($field['wide']) echo ' sm:col-span-2'; ?>">
          <label for="<?php echo $key; ?>" class="text-[.94rem] leading-snug font-semibold text-navy"><?php echo fbt_text($field['label']); ?> <?php echo $field['required'] ? '<span class="text-emerald" aria-hidden="true">*</span>' : '<span class="text-[.8rem] font-normal text-ink">' . fbt_word('(optional)', true) . '</span>'; ?></label>
          <?php if ($field['type'] === 'select') : ?>
          <select id="<?php echo $key; ?>" name="<?php echo $name; ?>" <?php echo $rest; ?>>
            <option value=""><?php echo fbt_word('Choose one', true); ?></option>
            <?php foreach ($field['options'] as $option) echo '<option>' . esc_html($option) . '</option>'; ?>
          </select>
          <?php elseif ($field['type'] === 'textarea') : ?>
          <textarea id="<?php echo $key; ?>" name="<?php echo $name; ?>" rows="5" <?php echo $rest; ?>></textarea>
          <?php else : ?>
          <input id="<?php echo $key; ?>" name="<?php echo $name; ?>" type="<?php echo esc_attr($field['type']); ?>" <?php echo $rest; ?>>
          <?php endif; ?>
          <p class="-mt-1.5 min-h-[1.1em] text-[.8rem] leading-snug text-error" id="<?php echo $key; ?>-error" aria-live="polite"></p>
        </div>
      <?php endforeach; ?>
      </div>
      <input type="checkbox" name="botcheck" class="absolute -left-[999rem]" tabindex="-1" aria-hidden="true">
      <?php if ($form['consent']) : ?>
      <div class="mt-4 flex items-start gap-2.5">
        <input type="checkbox" id="<?php echo esc_attr($id); ?>-consent" name="consent" class="size-6 shrink-0 accent-emerald" required aria-describedby="<?php echo esc_attr($id); ?>-consent-error">
        <label for="<?php echo esc_attr($id); ?>-consent" class="text-sm"><?php echo fbt_text($form['consent']); ?></label>
      </div>
      <p class="min-h-[1.1em] text-[.8rem] text-error" id="<?php echo esc_attr($id); ?>-consent-error" aria-live="polite"></p>
      <?php endif; ?>
      <button type="submit" class="btn mt-3 min-h-12 text-base disabled:cursor-progress disabled:opacity-70"><?php echo fbt_text($form['button']); ?></button>
      <p class="mt-3.5 text-[.94rem] text-navy data-[state=bad]:text-error data-[state=ok]:font-semibold data-[state=ok]:text-emerald" role="status" aria-live="polite" data-status></p>
    </form><?php
    return ob_get_clean();
}

/* ---------- Receiving ---------- */
add_action('rest_api_init', function () {
    register_rest_route('fbt/v1', '/form', ['methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'fbt_receive']);
});

function fbt_receive(WP_REST_Request $request) {
    $data = (array) $request->get_json_params();
    $form = fbt_find_form(sanitize_key($data['form'] ?? ''));
    $fail = fn($message, $code = 400) => new WP_REST_Response(['sent' => false, 'message' => $message], $code);
    if (!$form) return $fail('Unknown form.', 404);
    // Robots fill in the form at once; people need a moment
    if ((int) ($data['wait'] ?? 0) < 1500) return $fail(fbt_word('Please wait a moment and try again.'));

    // At most 6 messages in 10 minutes from one address. The address itself is not stored.
    $key = 'fbt_form_' . substr(wp_hash((string) ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 20);
    $count = (int) get_transient($key);
    if ($count >= 6) return $fail(fbt_word('Too many messages. Please try again later.'), 429);

    $lines = [];
    $reply = $who = '';
    foreach ($form['fields'] as $field) {
        $raw = $data[$field['name']] ?? '';
        $value = is_scalar($raw) ? mb_substr(trim($field['type'] === 'textarea' ? sanitize_textarea_field((string) $raw) : sanitize_text_field((string) $raw)), 0, $field['type'] === 'textarea' ? 5000 : 300) : '';
        if ($field['required'] && $value === '') return $fail(wp_strip_all_tags($field['label']) . ' ' . fbt_word('is required.'));
        if ($field['type'] === 'email' && $value !== '') {
            if (!is_email($value)) return $fail(fbt_word('Enter a valid email address.'));
            $reply = $reply ?: $value;
        }
        if ($field['type'] === 'select' && $value !== '' && !in_array($value, $field['options'], true)) return $fail(fbt_word('Please choose one of the options.'));
        if (!$who && $field['type'] === 'text') $who = $value;
        $lines[] = [wp_strip_all_tags($field['label']), $value];
    }
    if ($form['consent'] && empty($data['consent'])) return $fail(fbt_word('Please tick the box to continue.'));
    set_transient($key, $count + 1, 10 * MINUTE_IN_SECONDS);

    $page = mb_substr(sanitize_text_field((string) ($data['page'] ?? '')), 0, 200);
    $id = wp_insert_post(wp_slash(['post_type' => 'fbt_enquiry', 'post_status' => 'private', 'post_title' => $who ?: ($reply ?: 'Enquiry')]), true);
    if (is_wp_error($id)) return $fail($form['bad'], 500);
    update_post_meta($id, '_fbt_enquiry', wp_slash(['form' => $form['name'], 'lines' => $lines, 'page' => $page, 'email' => $reply]));
    update_post_meta($id, '_fbt_new', 1);

    $body = implode("\n\n", array_map(fn($line) => $line[0] . (str_ends_with($line[0], "?") ? "\n" : ":\n") . ($line[1] !== '' ? $line[1] : '-'), $lines)) . "\n\n" . fbt_word('Sent from') . ': ' . home_url($page) . "\n" . fbt_word('All enquiries') . ': ' . admin_url('admin.php?page=fbt-panel#enquiries');
    $sent = wp_mail(fbt_mail_to(), $form['subject'], $body, $reply ? ['Reply-To: ' . $reply] : []);
    update_post_meta($id, '_fbt_mailed', $sent ? 1 : 0);
    return ['sent' => true];
}

/* ---------- Email ---------- */
function fbt_mail_to() {
    return array_filter(array_map('trim', explode(',', (string) fbt_get('forms.to')))) ?: [get_option('admin_email')];
}
add_filter('wp_mail_from', fn($from) => is_email(fbt_get('forms.from_email')) ?: $from);
add_filter('wp_mail_from_name', fn($name) => fbt_get('forms.from_name') ?: ($name === 'WordPress' ? get_bloginfo('name') : $name));

/** The mail password is stored encrypted with the keys of this WordPress and never sent to the browser. */
function fbt_secret($value = null) {
    $key = hash('sha256', wp_salt('auth'), true);
    if ($value !== null) {
        if ($value === '') return delete_option('fbt_mail_secret');
        $iv = random_bytes(16);
        return update_option('fbt_mail_secret', base64_encode($iv . openssl_encrypt($value, 'aes-256-ctr', $key, OPENSSL_RAW_DATA, $iv)), false);
    }
    $raw = base64_decode((string) get_option('fbt_mail_secret', ''), true);
    return $raw && strlen($raw) > 16 ? (string) openssl_decrypt(substr($raw, 16), 'aes-256-ctr', $key, OPENSSL_RAW_DATA, substr($raw, 0, 16)) : '';
}

add_action('phpmailer_init', function ($mailer) {
    $smtp = fbt_get('forms.smtp');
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
        $mailer->Password = fbt_secret();
    }
});
