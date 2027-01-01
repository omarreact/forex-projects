<?php
/** The blog: what the templates share. Every choice comes from Site Panel > Blog. */
defined('ABSPATH') || exit;

/** The band of color over the photo at the top of the blog, for style="". */
function glb_shade() {
    $hero = glb_get('blog.hero');
    $color = glb_color($hero['shade']) ?: '#0A2018';
    if (strlen($color) < 7) $color = preg_replace('/([0-9a-f])/i', '$1$1', substr($color, 0, 4));
    $part = fn($share) => substr($color, 0, 7) . sprintf('%02X', (int) round(255 * min(100, max(0, (float) $hero['strength'])) / 100 * $share));
    return $hero['shade_style'] === 'even' ? 'background:' . $part(1) : "background:linear-gradient(90deg,{$part(1)} 0%,{$part(.9)} 45%,{$part(.42)} 100%)";
}

function glb_minutes($post = null) {
    return max(1, (int) ceil(count(preg_split('/\s+/u', trim(wp_strip_all_tags(strip_shortcodes(get_post($post)->post_content))))) / 220));
}

/** The categories of the filter above the list: [name, address, is it this page]. */
function glb_blog_filter() {
    $items = [[glb_word('All'), get_permalink((int) get_option('page_for_posts')) ?: home_url('/'), is_home()]];
    foreach (get_categories(['orderby' => 'count', 'order' => 'DESC', 'number' => 8]) as $term) {
        if ($term->slug !== 'uncategorized') $items[] = [$term->name, get_category_link($term), is_category($term->term_id)];
    }
    return count($items) > 1 ? $items : [];
}

/** Headings of an article for its contents list: [id, text]. The same ids are put in the text. */
function glb_heads($html) {
    preg_match_all('#<h2\b([^>]*)>(.*?)</h2>#is', $html, $found, PREG_SET_ORDER);
    $heads = [];
    foreach ($found as [, $attributes, $text]) {
        $id = preg_match('/\bid="([^"]+)"/', $attributes, $own) ? $own[1] : (sanitize_title(wp_strip_all_tags($text)) ?: 'part');
        for ($free = $id, $n = 2; isset($heads[$free]); $n++) $free = "$id-$n";
        $heads[$free] = trim(wp_strip_all_tags($text));
    }
    return $heads;
}
add_filter('the_content', function ($html) {
    if (!is_singular('post') || !in_the_loop() || !is_main_query()) return $html;
    $ids = array_keys(glb_heads($html));
    return preg_replace_callback('#<h2\b([^>]*)>#i', function ($m) use (&$ids) {
        $id = array_shift($ids);
        return !$id || strpos($m[1], ' id="') !== false ? $m[0] : "<h2{$m[1]} id=\"" . esc_attr($id) . '">';
    }, $html);
}, 30);

/** "Anna de Vries" -> "AV", for the round sign of an author. */
function glb_initials($name) {
    $words = preg_split('/\s+/u', trim($name));
    return mb_strtoupper(mb_substr($words[0], 0, 1) . (count($words) > 1 ? mb_substr(end($words), 0, 1) : ''));
}

/** Where an article can be shared: [name, address]. */
function glb_share_links($post) {
    [$url, $title] = array_map('rawurlencode', [get_permalink($post), html_entity_decode(get_the_title($post), ENT_QUOTES)]);
    $all = [
        'LinkedIn' => "https://www.linkedin.com/sharing/share-offsite/?url=$url", 'X' => "https://x.com/intent/post?url=$url&text=$title",
        'Facebook' => "https://www.facebook.com/sharer/sharer.php?u=$url", 'WhatsApp' => "https://wa.me/?text=$title%20$url",
        'Telegram' => "https://t.me/share/url?url=$url&text=$title", 'Pinterest' => "https://www.pinterest.com/pin/create/button/?url=$url&description=$title",
        'Reddit' => "https://www.reddit.com/submit?url=$url&title=$title", 'Email' => "mailto:?subject=$title&body=$url",
    ];
    return array_intersect_key($all, array_filter(glb_get('blog.share_to')));
}

/* ---------- Photos of the design as pictures of articles: known to the Media Library, loaded from GLB_MEDIA ---------- */

/** Adds one photo of content/photos.json to the Media Library, without copying it. */
function glb_linked_photo($name) {
    $known = get_posts(['post_type' => 'attachment', 'post_status' => 'inherit', 'meta_key' => '_glb_photo', 'meta_value' => $name, 'fields' => 'ids', 'numberposts' => 1]);
    if ($known) return $known[0];
    $photo = glb_json('photos')[$name];
    $sizes = array_map(fn($size) => ['file' => "$name-$size[0]x$size[1].webp", 'width' => $size[0], 'height' => $size[1], 'mime-type' => 'image/webp'], $photo['sizes']);
    $id = wp_insert_attachment(['post_title' => $photo['alt'], 'post_mime_type' => 'image/webp', 'post_status' => 'inherit', 'guid' => GLB_MEDIA . "/brand/photos/{$sizes[0]['file']}"], $sizes[0]['file']);
    update_post_meta($id, '_glb_photo', $name);
    update_post_meta($id, '_wp_attachment_image_alt', $photo['alt']);
    wp_update_attachment_metadata($id, ['width' => $sizes[0]['width'], 'height' => $sizes[0]['height'], 'file' => $sizes[0]['file'], 'sizes' => array_filter(['large' => $sizes[1] ?? null, 'medium' => $sizes[2] ?? null]), 'image_meta' => []]);
    return $id;
}
add_filter('wp_get_attachment_url', fn($url, $id) => get_post_meta($id, '_glb_photo', true) ? GLB_MEDIA . '/brand/photos/' . basename($url) : $url, 10, 2);
add_filter('wp_calculate_image_srcset', function ($sources, $size, $src, $meta, $id) {
    if (get_post_meta($id, '_glb_photo', true)) foreach ($sources as &$source) $source['url'] = GLB_MEDIA . '/brand/photos/' . basename($source['url']);
    return $sources;
}, 10, 5);

/* ---------- Example articles: demo/, one file per article ---------- */

/** Puts the example articles in WordPress. One that is there already, or in the trash, is left alone. */
function glb_demo() {
    $made = 0;
    $filtered = has_filter('content_save_pre', 'wp_filter_post_kses');
    if ($filtered) kses_remove_filters();
    foreach (glob(GLB_DIR . '/demo/*.html') as $i => $file) {
        if (!preg_match('/^<!--\n(.*?)\n-->\n(.*)$/s', str_replace("\r\n", "\n", file_get_contents($file)), $m)) continue;
        $item = [];
        foreach (explode("\n", $m[1]) as $line) { [$key, $value] = explode(':', $line, 2); $item[$key] = trim($value); }
        if (get_posts(['post_type' => 'post', 'post_status' => ['any', 'trash'], 'meta_key' => '_glb_demo', 'meta_value' => $item['slug'], 'fields' => 'ids', 'numberposts' => 1])) continue;
        $category = term_exists($item['category'], 'category') ?: wp_insert_term($item['category'], 'category');
        $content = preg_replace_callback('/\{\{(id|url):([\w-]+?)(?:@([\dx]+))?\}\}/', fn($p) => $p[1] === 'id' ? glb_linked_photo($p[2]) : GLB_MEDIA . "/brand/photos/$p[2]-$p[3].webp", trim($m[2]));
        $id = wp_insert_post(wp_slash([
            'post_type' => 'post', 'post_status' => 'publish', 'post_title' => $item['title'], 'post_name' => $item['slug'], 'post_excerpt' => $item['excerpt'], 'post_content' => $content,
            'post_date' => wp_date('Y-m-d H:i:s', time() - (2 + 7 * $i) * DAY_IN_SECONDS), 'post_author' => get_current_user_id() ?: (int) (get_users(['role' => 'administrator', 'number' => 1, 'fields' => 'ID'])[0] ?? 1),
            'post_category' => [(int) (is_array($category) ? $category['term_id'] : $category)], 'tags_input' => array_map('trim', explode(',', $item['tags'])), 'comment_status' => 'closed', 'ping_status' => 'closed',
            'meta_input' => ['_glb_demo' => $item['slug'], 'glb_description' => $item['excerpt']],
        ]));
        if (!$id) continue;
        set_post_thumbnail($id, glb_linked_photo($item['photo']));
        $made++;
    }
    if ($filtered) kses_init_filters();
    return $made;
}
