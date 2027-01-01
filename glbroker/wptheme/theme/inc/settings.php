<?php
/** Everything the Site Panel saves lives in one option, "glb_settings". Only what differs from the start values matters. */
defined('ABSPATH') || exit;

// The menu of the design changes at 1280 px, the text and columns at 768 px
const GLB_DEVICES = ['d' => '(min-width: 1280px)', 't' => '(min-width: 768px) and (max-width: 1279.98px)', 'm' => '(max-width: 767.98px)'];

/** Colors of the design: name in the CSS => [name in the panel, value]. The build puts these names in place of the values. */
const GLB_COLORS = [
    'forest' => ['Headings, dark sections', '#0A2018'], 'green' => ['Links, small titles', '#127C4D'], 'fern' => ['Menu, active', '#117A45'], 'leaf' => ['Icons, marks', '#3EBA49'],
    'lime' => ['Accent, light green', '#8CE232'], 'grass' => ['Middle of the green flow', '#62D13D'], 'sprout' => ['End of the green flow', '#A6E83C'], 'pine' => ['Start of the green flow', '#08583F'], 'moss' => ['Buttons, middle', '#17914C'],
    'night' => ['Text on light green', '#062615'], 'ink' => ['Text', '#46535F'], 'paper' => ['Grey sections', '#F5F6F4'], 'line' => ['Lines', '#DADFE3'], 'soft' => ['Text on dark', '#CCE0D5'],
];

function glb_json($file) {
    static $cache = [];
    return $cache[$file] ??= json_decode(file_get_contents(GLB_DIR . "/content/$file.json"), true) ?: [];
}

function glb_defaults() {
    static $all;
    if ($all) return $all;
    $made = glb_json('defaults');
    $devices = fn($values) => array_fill_keys(['d', 't', 'm'], $values);
    $all = [
        'brand' => [
            'type' => 'symbol', // symbol: the symbol and the name of the design; image: a picture of your own
            'image' => '', 'image_w' => 0, 'image_h' => 0, 'dark' => '', 'dark_w' => 0, 'dark_h' => 0,
            'alt' => 'Grey Label Broker', 'icon' => '', 'share' => '',
        ],
        'header' => $made['header'] + [
            // Empty = as designed
            'devices' => $devices(['icon' => '', 'text' => '', 'height' => '', 'pad' => '', 'menu' => '', 'gap' => '', 'button' => '', 'bg' => '', 'color' => '', 'stick' => '', 'place' => '', 'hide_icon' => false, 'hide_text' => false, 'hide_menu' => false, 'hide_chat' => false, 'hide_social' => false, 'hide_button' => false]),
        ],
        'chat' => $made['chat'] + ['bar' => true, 'foot' => true], // WhatsApp and Telegram buttons
        'footer' => $made['footer'] + [
            'word' => 'Grey Label Broker', // large, at the bottom
            'social' => [], // also in the header: each link has a switch for both places
            'social_look' => '', // '' icons, 'named' icons with names, 'text' names
            'devices' => $devices(['icon' => '', 'text' => '', 'height' => '', 'top' => '', 'bottom' => '', 'size' => '', 'columns' => '', 'bg' => '', 'color' => '', 'align' => '', 'hide_logo' => false, 'hide_blurb' => false, 'hide_groups' => false, 'hide_buttons' => false, 'hide_chat' => false, 'hide_social' => false, 'hide_line' => false, 'hide_word' => false]),
        ],
        'band' => $made['band'] + ['show' => true],
        'style' => [
            'colors' => [], 'font' => '', 'heading_font' => '', 'font_file' => '', 'font_name' => '',
            'devices' => $devices(['body' => '', 'heading' => '', 'space' => '']),
        ],
        'forms' => ['list' => [glb_quote_form(), glb_contact_form()], 'to' => '', 'from_name' => '', 'from_email' => '', 'smtp' => ['on' => false, 'host' => '', 'port' => 587, 'secure' => 'tls', 'user' => '']],
        'blog' => [
            // Banner of the blog, its lists and the articles
            'title' => 'Grey Label Broker Blog', 'intro' => 'Practical reading for people running brokerages.',
            'photo' => '{{HERO}}-1920x1080.webp', 'photo_small' => '',
            'hero' => ['show' => true, 'height' => 'medium', 'align' => 'left', 'crumbs' => true, 'shade' => '#0A2018', 'strength' => 96, 'shade_style' => 'side'],
            // List of articles
            'name' => 'Blog', 'list' => 'Latest articles', 'filter' => true, 'search' => true, 'lead' => true, 'sections' => true, 'band' => true,
            'columns' => 3, 'per_page' => 10, 'image' => true, 'date' => true, 'author' => true, 'category' => true, 'time' => true, 'tags' => false, 'excerpt' => true, 'words' => 22,
            'read' => 'Read article', 'empty' => 'No articles yet. Please come back soon.',
            // Article page
            'post' => ['image' => true, 'category' => true, 'date' => true, 'updated' => false, 'author' => true, 'time' => true, 'excerpt' => true, 'contents' => true, 'share' => true, 'tags' => true, 'help' => true, 'author_box' => true, 'nav' => true],
            'share_to' => ['LinkedIn' => true, 'X' => true, 'Facebook' => true, 'WhatsApp' => true, 'Telegram' => false, 'Pinterest' => false, 'Reddit' => false, 'Email' => false],
            'back' => 'All articles', 'related' => true, 'more' => 'More articles',
            'search_title' => 'Search results for “%s”', 'search_empty' => 'Nothing found. Try other words.',
        ],
        'words' => [], // fixed words of the theme: Site Panel > Words
        'code' => ['css' => '', 'head' => '', 'body' => '', 'end' => ''], // Site Panel > Code
        'media' => '', // another address for the photos of the design
        'protect' => ['rightclick' => false], // true: visitors get no right-click menu
        'speed' => ['inline' => true, 'motion' => true, 'film' => true, 'globe' => true],
    ];
    return $all;
}

function glb_form_field($name, $label, $type, $required, $more = []) {
    return $more + compact('name', 'label', 'type', 'required') + ['options' => [], 'wide' => false, 'auto' => ''];
}

/** What every form of the design has in common. */
function glb_form_base() {
    return [
        'consent' => 'I agree that Grey Label Broker may use these details to reply to this enquiry, as set out in the [privacy policy](/privacy-policy/).',
        'ok' => 'Thank you. Your message has been sent and we will reply soon.', 'bad' => 'Sorry, the message could not be sent. Please try again in a few minutes.',
        'fields' => [
            glb_form_field('name', 'Full name', 'text', true, ['auto' => 'name']),
            glb_form_field('email', 'Work email', 'email', true, ['auto' => 'email']),
            glb_form_field('company', 'Company', 'text', false, ['auto' => 'organization']),
            glb_form_field('phone', 'Phone or WhatsApp', 'tel', false, ['auto' => 'tel']),
        ],
    ];
}

function glb_quote_form() {
    $form = ['id' => 'quote', 'name' => 'Quote form', 'subject' => 'Quote request from Grey Label Broker website', 'button' => 'Send quote request'] + glb_form_base();
    $form['fields'][] = glb_form_field('service', 'What do you need?', 'select', true, ['options' => ['Grey label', 'White label', 'MT4/MT5 admin licence', 'Turnkey brokerage', 'Liquidity and bridge', 'CRM and client portal', 'Company and licence', 'Other']]);
    $form['fields'][] = glb_form_field('platform', 'Platform', 'select', false, ['options' => ['MT4', 'MT5', 'Both', 'Not sure yet']]);
    $form['fields'][] = glb_form_field('timeline', 'When do you want to launch?', 'select', false, ['wide' => true, 'options' => ['Within 1 month', '1 to 3 months', '3 to 6 months', 'Just researching']]);
    $form['fields'][] = glb_form_field('message', 'Your plans', 'textarea', true, ['wide' => true]);
    return $form;
}

function glb_contact_form() {
    $form = ['id' => 'contact', 'name' => 'Contact form', 'subject' => 'Contact message from Grey Label Broker website', 'button' => 'Send message'] + glb_form_base();
    $form['fields'][] = glb_form_field('message', 'Message', 'textarea', true, ['wide' => true]);
    return $form;
}

/** Saved values over the start values. Lists (menu items, fields ...) are taken whole. */
function glb_merge($base, $saved) {
    if (!is_array($base) || !is_array($saved)) return $saved;
    if ($base === [] || array_keys($base) === range(0, count($base) - 1)) return $saved;
    foreach ($saved as $key => $value) $base[$key] = array_key_exists($key, $base) ? glb_merge($base[$key], $value) : $value;
    return $base;
}

/** The settings. glb_settings($draft) uses unsaved ones for the rest of the request: the preview in the panel. */
function glb_settings($draft = null) {
    static $all = null;
    if ($draft !== null) $all = glb_merge(glb_defaults(), $draft);
    return $all ??= glb_merge(glb_defaults(), (array) get_option('glb_settings', []));
}

/** One value: glb_get('blog.title'). */
function glb_get($path) {
    $value = glb_settings();
    foreach (explode('.', $path) as $key) $value = $value[$key] ?? null;
    return $value;
}

/** Own code is saved as it is, but only from people who may use free HTML in WordPress. For others it stays as it was. */
function glb_clean_code($value) {
    $now = glb_merge(glb_defaults()['code'], (array) (((array) get_option('glb_settings', []))['code'] ?? []));
    if (!current_user_can('unfiltered_html')) return $now;
    $code = array_map(fn($text) => is_string($text) ? trim(str_replace("\r\n", "\n", $text)) : '', array_intersect_key((array) $value, $now)) + $now;
    $code['css'] = preg_replace('~</?\s*style[^>]*>~i', '', $code['css']);
    return $code;
}

/** Cleans what the panel sends. Text may hold simple marks; anything else is stripped. */
function glb_clean($value, $key = '', $depth = 0) {
    if ($depth > 9) return null;
    if ($key === 'code' && $depth === 1) return glb_clean_code($value);
    if ($key === 'media' && $depth === 1) return untrailingslashit(esc_url_raw(trim((string) $value), ['https', 'http']));
    if (is_array($value)) {
        $clean = [];
        foreach ($value as $name => $item) $clean[is_int($name) ? $name : preg_replace('/[^\w-]/', '', $name)] = glb_clean($item, (string) $name, $depth + 1);
        return $clean;
    }
    if (is_bool($value) || is_int($value) || is_float($value) || $value === null) return $value;
    $value = (string) $value;
    if (in_array($key, ['url', 'image', 'dark', 'icon_url', 'share', 'photo', 'photo_small', 'font_file'], true)) return glb_local(esc_url_raw(trim($value)));
    if ($key === 'to') return implode(', ', array_filter(array_map('sanitize_email', preg_split('/[,;\s]+/', $value))));
    return wp_kses($value, ['strong' => [], 'em' => [], 'b' => [], 'i' => [], 'br' => []]);
}

function glb_save($settings) {
    $settings = array_intersect_key(glb_clean($settings), glb_defaults());
    $old = get_option('glb_settings');
    if ($old && $old != $settings) {
        // The last ten versions, to go back to
        $history = array_slice(array_merge([['time' => time(), 'by' => wp_get_current_user()->display_name, 'settings' => $old]], (array) get_option('glb_history', [])), 0, 10);
        update_option('glb_history', $history, false);
    }
    update_option('glb_settings', $settings);
    update_option('posts_per_page', max(1, (int) ($settings['blog']['per_page'] ?? 10)));
    glb_settings($settings);
    do_action('glb_saved');
}
