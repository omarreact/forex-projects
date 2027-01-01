<?php
/** Everything the Site Panel saves lives in one option, "glf_settings". Only what differs from the start values matters. */
defined('ABSPATH') || exit;

// The menu of the design changes at 1024 px, the text and columns at 641 px
const GLF_DEVICES = ['d' => '(min-width: 1024px)', 't' => '(min-width: 641px) and (max-width: 1023.98px)', 'm' => '(max-width: 640.98px)'];

/** Colors of the design: name in the CSS => [name in the panel, value]. */
const GLF_COLORS = [
    'cobalt' => ['Main color, buttons, links', '#1438F5'], 'cobalt-dark' => ['Button when pointed at', '#0E2BC9'], 'amber' => ['Accent on dark', '#FFB547'],
    'midnight' => ['Headings, dark sections', '#0A1033'], 'night' => ['Home page banner', '#070C26'], 'tile' => ['Icon tiles on dark', '#1A2559'],
    'ink' => ['Text', '#2F3757'], 'slate' => ['Quiet text', '#4B5578'], 'mist' => ['Light blue sections', '#EEF1FF'], 'mist-light' => ['Very light boxes', '#F6F7FF'],
    'haze' => ['Text on the banner', '#D5DBF7'], 'haze-blue' => ['Text on dark sections', '#C8D0F3'], 'ice-light' => ['Text on blue sections', '#E9EDFF'], 'line' => ['Lines', '#D9DEF5'],
    'green' => ['Message sent, done', '#0B7A4B'], 'ochre' => ['Dark orange', '#9A5B00'], 'coffee' => ['Text on orange', '#2B2410'], 'sky' => ['Light blue in drawings', '#7C93FF'],
];

/** Space above and below sections, for "Space between sections": class in the pages => [what it sets, value]. */
const GLF_SPACES = [
    'py-[clamp(4rem,8vw,7.5rem)]' => ['padding-block', 'clamp(4rem,8vw,7.5rem)'], 'pb-[clamp(4rem,8vw,7.5rem)]' => ['padding-bottom', 'clamp(4rem,8vw,7.5rem)'],
    'py-[clamp(2.75rem,5vw,4.5rem)]' => ['padding-block', 'clamp(2.75rem,5vw,4.5rem)'],
];

function glf_json($file) {
    static $cache = [];
    return $cache[$file] ??= json_decode(file_get_contents(GLF_DIR . "/content/$file.json"), true) ?: [];
}

function glf_defaults() {
    static $all;
    if ($all) return $all;
    $made = glf_json('defaults');
    $devices = fn($values) => array_fill_keys(['d', 't', 'm'], $values);
    $all = [
        'brand' => [
            'type' => 'image', // image: a picture; symbol: the symbol with text beside it
            'first' => 'Grey Label', 'second' => 'Forex',
            'image' => '/assets/brand/logo.webp', 'image_w' => 481, 'image_h' => 132, 'dark' => '/assets/brand/logo-light.webp', 'dark_w' => 481, 'dark_h' => 132,
            'alt' => 'Grey Label Forex', 'icon' => '', 'share' => '',
        ],
        'header' => $made['header'] + [
            // Empty = as designed
            'devices' => $devices(['icon' => '', 'text' => '', 'height' => '', 'pad' => '', 'menu' => '', 'gap' => '', 'button' => '', 'bg' => '', 'color' => '', 'stick' => '', 'place' => '', 'hide_icon' => false, 'hide_text' => false, 'hide_menu' => false, 'hide_chat' => false, 'hide_social' => false, 'hide_button' => false]),
        ],
        'chat' => $made['chat'] + ['bar' => true, 'foot' => true], // WhatsApp and Telegram buttons
        'footer' => $made['footer'] + [
            'social' => [], // also in the header: each link has a switch for both places
            'social_look' => '', // '' icons, 'named' icons with names, 'text' names
            'devices' => $devices(['icon' => '', 'text' => '', 'height' => '', 'top' => '', 'bottom' => '', 'size' => '', 'columns' => '', 'bg' => '', 'card' => '', 'color' => '', 'align' => '', 'hide_logo' => false, 'hide_blurb' => false, 'hide_button' => false, 'hide_groups' => false, 'hide_chat' => false, 'hide_social' => false, 'hide_line' => false, 'hide_legal' => false]),
        ],
        'band' => $made['band'] + ['show' => true],
        'style' => [
            'colors' => [], 'font' => '', 'heading_font' => '', 'font_file' => '', 'font_name' => '',
            'devices' => $devices(['body' => '', 'heading' => '', 'space' => '']),
        ],
        'forms' => ['list' => [glf_quote_form(), glf_contact_form()], 'to' => '', 'from_name' => '', 'from_email' => '', 'smtp' => ['on' => false, 'host' => '', 'port' => 587, 'secure' => 'tls', 'user' => '']],
        'blog' => [
            // Banner of the blog, its lists and the articles
            'title' => 'Forex Broker Guides, Brokerage News and Industry Updates', 'intro' => 'Honest, practical articles written by people who set up and support brokerages for a living.',
            'photo' => '/assets/photos/city-buildings-air-1920.webp', 'photo_small' => '/assets/photos/city-buildings-air-960.webp',
            'hero' => ['show' => true, 'height' => 'medium', 'align' => 'left', 'crumbs' => true, 'shade' => '#080D2C', 'strength' => 92, 'shade_style' => 'side'],
            // List of articles
            'name' => 'Blog', 'list' => 'Latest articles', 'filter' => true, 'search' => true, 'lead' => true, 'sections' => true,
            'columns' => 2, 'per_page' => 9, 'image' => true, 'date' => true, 'author' => true, 'category' => true, 'time' => true, 'tags' => false, 'excerpt' => true, 'words' => 22,
            'read' => 'Read article', 'empty' => 'No articles yet. Please come back soon.',
            // Article page
            'post' => ['image' => true, 'category' => true, 'date' => true, 'updated' => false, 'author' => true, 'time' => true, 'excerpt' => true, 'contents' => true, 'share' => true, 'tags' => true, 'author_box' => true, 'nav' => true],
            'share_to' => ['LinkedIn' => true, 'X' => true, 'Facebook' => true, 'WhatsApp' => true, 'Telegram' => false, 'Pinterest' => false, 'Reddit' => false, 'Email' => false],
            'back' => 'All articles', 'related' => true, 'more' => 'More articles',
            'search_title' => 'Search results for “%s”', 'search_empty' => 'Nothing found. Try other words.',
        ],
        'words' => [], // fixed words of the theme: Site Panel > Words
        'code' => ['css' => '', 'head' => '', 'body' => '', 'end' => ''], // Site Panel > Code
        'media' => '', // another address for the photos of the design
        'protect' => ['rightclick' => false], // true: visitors get no right-click menu
        'speed' => ['inline' => true, 'motion' => true, 'candles' => true, 'film' => true],
    ];
    return $all;
}

function glf_form_field($name, $label, $type, $required, $more = []) {
    return $more + compact('name', 'label', 'type', 'required') + ['options' => [], 'wide' => false, 'auto' => ''];
}

/** What every form of the design has in common. */
function glf_form_base() {
    return [
        'consent' => 'I agree that Grey Label Forex may use these details to reply to this enquiry, as set out in the [privacy policy](/privacy-policy/).',
        'ok' => 'Thank you. Your message has been sent and we will reply soon.', 'bad' => 'Sorry, the message could not be sent. Please try again in a few minutes.',
        'fields' => [
            glf_form_field('name', 'Full name', 'text', true, ['auto' => 'name']),
            glf_form_field('email', 'Work email', 'email', true, ['auto' => 'email']),
            glf_form_field('company', 'Company', 'text', false, ['auto' => 'organization']),
            glf_form_field('phone', 'Phone or WhatsApp', 'tel', false, ['auto' => 'tel']),
        ],
    ];
}

function glf_quote_form() {
    $form = ['id' => 'quote', 'name' => 'Quote form', 'subject' => 'Quote request from Grey Label Forex website', 'button' => 'Send quote request'] + glf_form_base();
    $form['fields'][] = glf_form_field('service', 'What do you need?', 'select', true, ['options' => ['Grey label', 'White label', 'MT4/MT5 admin licence', 'Turnkey brokerage', 'Liquidity and bridge', 'CRM and client portal', 'Company and licence', 'Other']]);
    $form['fields'][] = glf_form_field('platform', 'Platform', 'select', false, ['options' => ['MT4', 'MT5', 'Both', 'Not sure yet']]);
    $form['fields'][] = glf_form_field('timeline', 'When do you want to launch?', 'select', false, ['wide' => true, 'options' => ['Within 1 month', '1 to 3 months', '3 to 6 months', 'Just researching']]);
    $form['fields'][] = glf_form_field('message', 'Your plans', 'textarea', true, ['wide' => true]);
    return $form;
}

function glf_contact_form() {
    $form = ['id' => 'contact', 'name' => 'Contact form', 'subject' => 'Contact message from Grey Label Forex website', 'button' => 'Send message'] + glf_form_base();
    $form['fields'][] = glf_form_field('message', 'Message', 'textarea', true, ['wide' => true]);
    return $form;
}

/** Saved values over the start values. Lists (menu items, fields ...) are taken whole. */
function glf_merge($base, $saved) {
    if (!is_array($base) || !is_array($saved)) return $saved;
    if ($base === [] || array_keys($base) === range(0, count($base) - 1)) return $saved;
    foreach ($saved as $key => $value) $base[$key] = array_key_exists($key, $base) ? glf_merge($base[$key], $value) : $value;
    return $base;
}

/** The settings. glf_settings($draft) uses unsaved ones for the rest of the request: the preview in the panel. */
function glf_settings($draft = null) {
    static $all = null;
    if ($draft !== null) $all = glf_merge(glf_defaults(), $draft);
    return $all ??= glf_merge(glf_defaults(), (array) get_option('glf_settings', []));
}

/** One value: glf_get('blog.title'). */
function glf_get($path) {
    $value = glf_settings();
    foreach (explode('.', $path) as $key) $value = $value[$key] ?? null;
    return $value;
}

/** Own code is saved as it is, but only from people who may use free HTML in WordPress. For others it stays as it was. */
function glf_clean_code($value) {
    $now = glf_merge(glf_defaults()['code'], (array) (((array) get_option('glf_settings', []))['code'] ?? []));
    if (!current_user_can('unfiltered_html')) return $now;
    $code = array_map(fn($text) => is_string($text) ? trim(str_replace("\r\n", "\n", $text)) : '', array_intersect_key((array) $value, $now)) + $now;
    $code['css'] = preg_replace('~</?\s*style[^>]*>~i', '', $code['css']);
    return $code;
}

/** Cleans what the panel sends. Text may hold simple marks; anything else is stripped. */
function glf_clean($value, $key = '', $depth = 0) {
    if ($depth > 9) return null;
    if ($key === 'code' && $depth === 1) return glf_clean_code($value);
    if ($key === 'media' && $depth === 1) return untrailingslashit(esc_url_raw(trim((string) $value), ['https', 'http']));
    if (is_array($value)) {
        $clean = [];
        foreach ($value as $name => $item) $clean[is_int($name) ? $name : preg_replace('/[^\w-]/', '', $name)] = glf_clean($item, (string) $name, $depth + 1);
        return $clean;
    }
    if (is_bool($value) || is_int($value) || is_float($value) || $value === null) return $value;
    $value = (string) $value;
    if (in_array($key, ['url', 'image', 'dark', 'icon_url', 'share', 'photo', 'photo_small', 'font_file'], true)) return glf_local(esc_url_raw(trim($value)));
    if ($key === 'to') return implode(', ', array_filter(array_map('sanitize_email', preg_split('/[,;\s]+/', $value))));
    return wp_kses($value, ['strong' => [], 'em' => [], 'b' => [], 'i' => [], 'br' => []]);
}

function glf_save($settings) {
    $settings = array_intersect_key(glf_clean($settings), glf_defaults());
    $old = get_option('glf_settings');
    if ($old && $old != $settings) {
        // The last ten versions, to go back to
        $history = array_slice(array_merge([['time' => time(), 'by' => wp_get_current_user()->display_name, 'settings' => $old]], (array) get_option('glf_history', [])), 0, 10);
        update_option('glf_history', $history, false);
    }
    update_option('glf_settings', $settings);
    update_option('posts_per_page', max(1, (int) ($settings['blog']['per_page'] ?? 9)));
    glf_settings($settings);
    do_action('glf_saved');
}
