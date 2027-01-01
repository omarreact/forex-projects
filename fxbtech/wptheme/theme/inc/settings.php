<?php
/** Everything the Site Panel saves lives in one option, "fxb_settings". Only what differs from the start values matters. */
defined('ABSPATH') || exit;

// The menu of the design changes at 1200 px, the text and columns at 641 px
const FXB_DEVICES = ['d' => '(min-width: 1200px)', 't' => '(min-width: 641px) and (max-width: 1199.98px)', 'm' => '(max-width: 640.98px)'];

/** Colors of the design: name in the CSS => [name in the panel, value]. */
const FXB_COLORS = [
    'cyan' => ['Main color, buttons, links', '#22D3EE'], 'cyan-light' => ['Button when pointed at', '#6BE5F7'], 'sky' => ['Icons', '#7FB0FF'], 'electric' => ['Second color', '#2E7BFF'],
    'blue' => ['Blue cards', '#1D62DC'], 'royal' => ['Closing band', '#1650BE'], 'night' => ['Page background', '#0B1016'], 'alt' => ['Every second section', '#101924'], 'panel' => ['Sections of the home page', '#121A24'],
    'card' => ['Cards', '#152133'], 'menu' => ['Menu bar and panels', '#111A28'], 'footer' => ['Footer', '#080D15'], 'frost' => ['Headings', '#E6EDF5'], 'mist' => ['Text', '#B7C4D4'], 'soft' => ['Text of articles', '#C6D3E3'],
    'steel' => ['Quiet text', '#A3B0C0'], 'pale' => ['Text on the banner', '#D3DDE9'], 'line' => ['Lines', '#2A3646'], 'card-line' => ['Borders of cards', '#2A3E5C'], 'green' => ['Done, ready', '#3BD98B'],
];

/** Space above and below sections, for "Space between sections": class in the pages => [what it sets, value]. */
const FXB_SPACES = [
    'py-[clamp(3.5rem,6vw,5.5rem)]' => ['padding-block', 'clamp(3.5rem,6vw,5.5rem)'], 'py-[clamp(2.5rem,4vw,3.75rem)]' => ['padding-block', 'clamp(2.5rem,4vw,3.75rem)'],
    'pb-[clamp(4rem,7vw,6.5rem)]' => ['padding-bottom', 'clamp(4rem,7vw,6.5rem)'],
];

function fxb_json($file) {
    static $cache = [];
    return $cache[$file] ??= json_decode(file_get_contents(FXB_DIR . "/content/$file.json"), true) ?: [];
}

function fxb_defaults() {
    static $all;
    if ($all) return $all;
    $made = fxb_json('defaults');
    $devices = fn($values) => array_fill_keys(['d', 't', 'm'], $values);
    $all = [
        'brand' => [
            'type' => 'image', // image: a picture; symbol: the symbol with text beside it
            'first' => 'ForexBroker', 'second' => 'Tech',
            'image' => '/assets/brand/logo-light.webp', 'image_w' => 534, 'image_h' => 102, 'dark' => '', 'dark_w' => 0, 'dark_h' => 0,
            'alt' => 'ForexBrokerTech', 'icon' => '', 'share' => '',
        ],
        'header' => $made['header'] + [
            // Empty = as designed
            'devices' => $devices(['icon' => '', 'text' => '', 'height' => '', 'pad' => '', 'menu' => '', 'gap' => '', 'button' => '', 'bg' => '', 'color' => '', 'stick' => '', 'place' => '', 'hide_icon' => false, 'hide_text' => false, 'hide_menu' => false, 'hide_chat' => false, 'hide_social' => false, 'hide_button' => false]),
        ],
        'chat' => $made['chat'] + ['bar' => true, 'foot' => true], // WhatsApp and Telegram buttons
        'footer' => $made['footer'] + [
            'social' => [], // also in the header: each link has a switch for both places
            'social_look' => '', // '' icons, 'named' icons with names, 'text' names
            'devices' => $devices(['icon' => '', 'text' => '', 'height' => '', 'top' => '', 'bottom' => '', 'size' => '', 'columns' => '', 'bg' => '', 'color' => '', 'align' => '', 'hide_logo' => false, 'hide_blurb' => false, 'hide_groups' => false, 'hide_chat' => false, 'hide_social' => false, 'hide_line' => false]),
        ],
        'band' => $made['band'] + ['show' => true],
        'style' => [
            'colors' => [], 'font' => '', 'heading_font' => '', 'font_file' => '', 'font_name' => '',
            'devices' => $devices(['body' => '', 'heading' => '', 'space' => '']),
        ],
        'forms' => ['list' => [fxb_quote_form(), fxb_contact_form()], 'to' => '', 'from_name' => '', 'from_email' => '', 'smtp' => ['on' => false, 'host' => '', 'port' => 587, 'secure' => 'tls', 'user' => '']],
        'blog' => [
            // Banner of the blog, its lists and the articles
            'title' => 'Forex Brokerage Technology Blog', 'intro' => 'Practical guides, news and analysis for people who run brokerages. Written for operators: founders, managers and brokerage teams.',
            'photo' => '/assets/photos/global-network-lights-over-earth-1920.webp', 'photo_small' => '/assets/photos/global-network-lights-over-earth-1000.webp',
            'hero' => ['show' => true, 'height' => 'medium', 'align' => 'left', 'crumbs' => true, 'shade' => '#0B1016', 'strength' => 88, 'shade_style' => 'side'],
            // List of articles
            'name' => 'Blog', 'list' => 'Read the Latest', 'filter' => true, 'search' => true, 'lead' => true, 'sections' => true,
            'columns' => 3, 'per_page' => 10, 'image' => true, 'date' => true, 'author' => true, 'category' => true, 'time' => true, 'tags' => false, 'excerpt' => true, 'words' => 22,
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
        'speed' => ['inline' => true, 'motion' => true, 'drawings' => true, 'slider' => true],
    ];
    return $all;
}

function fxb_form_field($name, $label, $type, $required, $more = []) {
    return $more + compact('name', 'label', 'type', 'required') + ['options' => [], 'wide' => false, 'auto' => ''];
}

/** What every form of the design has in common. */
function fxb_form_base() {
    return [
        'consent' => 'I agree that ForexBrokerTech may use these details to reply to this enquiry, as set out in the [privacy policy](/privacy-policy/).',
        'ok' => 'Thank you. Your message has been sent and we will reply soon.', 'bad' => 'Sorry, the message could not be sent. Please try again in a few minutes.',
        'fields' => [
            fxb_form_field('name', 'Full name', 'text', true, ['auto' => 'name']),
            fxb_form_field('email', 'Work email', 'email', true, ['auto' => 'email']),
            fxb_form_field('company', 'Company', 'text', false, ['auto' => 'organization']),
            fxb_form_field('phone', 'Phone or WhatsApp', 'tel', false, ['auto' => 'tel']),
        ],
    ];
}

function fxb_quote_form() {
    $form = ['id' => 'quote', 'name' => 'Quote form', 'subject' => 'Quote request from ForexBrokerTech website', 'button' => 'Send quote request'] + fxb_form_base();
    $form['fields'][] = fxb_form_field('service', 'What do you need?', 'select', true, ['options' => ['Grey label', 'White label', 'MT4/MT5 admin licence', 'Turnkey brokerage', 'Liquidity and bridge', 'CRM and client portal', 'Company and licence', 'Other']]);
    $form['fields'][] = fxb_form_field('platform', 'Platform', 'select', false, ['options' => ['MT4', 'MT5', 'Both', 'Not sure yet']]);
    $form['fields'][] = fxb_form_field('timeline', 'When do you want to launch?', 'select', false, ['wide' => true, 'options' => ['Within 1 month', '1 to 3 months', '3 to 6 months', 'Just researching']]);
    $form['fields'][] = fxb_form_field('message', 'Your plans', 'textarea', true, ['wide' => true]);
    return $form;
}

function fxb_contact_form() {
    $form = ['id' => 'contact', 'name' => 'Contact form', 'subject' => 'Contact message from ForexBrokerTech website', 'button' => 'Send message'] + fxb_form_base();
    $form['fields'][] = fxb_form_field('message', 'Message', 'textarea', true, ['wide' => true]);
    return $form;
}

/** Saved values over the start values. Lists (menu items, fields ...) are taken whole. */
function fxb_merge($base, $saved) {
    if (!is_array($base) || !is_array($saved)) return $saved;
    if ($base === [] || array_keys($base) === range(0, count($base) - 1)) return $saved;
    foreach ($saved as $key => $value) $base[$key] = array_key_exists($key, $base) ? fxb_merge($base[$key], $value) : $value;
    return $base;
}

/** The settings. fxb_settings($draft) uses unsaved ones for the rest of the request: the preview in the panel. */
function fxb_settings($draft = null) {
    static $all = null;
    if ($draft !== null) $all = fxb_merge(fxb_defaults(), $draft);
    return $all ??= fxb_merge(fxb_defaults(), (array) get_option('fxb_settings', []));
}

/** One value: fxb_get('blog.title'). */
function fxb_get($path) {
    $value = fxb_settings();
    foreach (explode('.', $path) as $key) $value = $value[$key] ?? null;
    return $value;
}

/** Own code is saved as it is, but only from people who may use free HTML in WordPress. For others it stays as it was. */
function fxb_clean_code($value) {
    $now = fxb_merge(fxb_defaults()['code'], (array) (((array) get_option('fxb_settings', []))['code'] ?? []));
    if (!current_user_can('unfiltered_html')) return $now;
    $code = array_map(fn($text) => is_string($text) ? trim(str_replace("\r\n", "\n", $text)) : '', array_intersect_key((array) $value, $now)) + $now;
    $code['css'] = preg_replace('~</?\s*style[^>]*>~i', '', $code['css']);
    return $code;
}

/** Cleans what the panel sends. Text may hold simple marks; anything else is stripped. */
function fxb_clean($value, $key = '', $depth = 0) {
    if ($depth > 9) return null;
    if ($key === 'code' && $depth === 1) return fxb_clean_code($value);
    if ($key === 'media' && $depth === 1) return untrailingslashit(esc_url_raw(trim((string) $value), ['https', 'http']));
    if (is_array($value)) {
        $clean = [];
        foreach ($value as $name => $item) $clean[is_int($name) ? $name : preg_replace('/[^\w-]/', '', $name)] = fxb_clean($item, (string) $name, $depth + 1);
        return $clean;
    }
    if (is_bool($value) || is_int($value) || is_float($value) || $value === null) return $value;
    $value = (string) $value;
    if (in_array($key, ['url', 'image', 'dark', 'icon_url', 'share', 'photo', 'photo_small', 'font_file'], true)) return fxb_local(esc_url_raw(trim($value)));
    if ($key === 'to') return implode(', ', array_filter(array_map('sanitize_email', preg_split('/[,;\s]+/', $value))));
    return wp_kses($value, ['strong' => [], 'em' => [], 'b' => [], 'i' => [], 'br' => []]);
}

function fxb_save($settings) {
    $settings = array_intersect_key(fxb_clean($settings), fxb_defaults());
    $old = get_option('fxb_settings');
    if ($old && $old != $settings) {
        // The last ten versions, to go back to
        $history = array_slice(array_merge([['time' => time(), 'by' => wp_get_current_user()->display_name, 'settings' => $old]], (array) get_option('fxb_history', [])), 0, 10);
        update_option('fxb_history', $history, false);
    }
    update_option('fxb_settings', $settings);
    update_option('posts_per_page', max(1, (int) ($settings['blog']['per_page'] ?? 10)));
    fxb_settings($settings);
    do_action('fxb_saved');
}
