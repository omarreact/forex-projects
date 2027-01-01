<?php
/**
 * Header: logo, menu and button. Everything comes from Site Panel > Header.
 * Each menu item opens a wide panel: a photo card that shows the page you point at, the links, and a help box.
 */
defined('ABSPATH') || exit;
$header = glb_get('header');
$help = $header['help'];
$button = $header['button'];
$here = glb_here();
$arrow = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
/** One link of a panel. The photo card shows its photo and words while you point at it. */
$link = function ($item) use ($here) {
    $url = glb_url($item['url']);
    printf('<a href="%s" class="nav-dropdown-link mm-link%s"%s%s data-mm-title="%s" data-mm-desc="%s">%s<span class="mm-tx"><b>%s</b>%s</span></a>',
        esc_url($url), glb_hide($item['hide'] ?? []), $url === $here ? ' aria-current="page"' : '', $item['image'] ? ' data-mm-img="' . esc_url(glb_url($item['image'])) . '" data-mm-alt="' . esc_attr($item['alt'] ?? '') . '"' : '',
        esc_attr(wp_strip_all_tags($item['label'])), esc_attr(wp_strip_all_tags($item['about'] ?: $item['text'])), $item['icon'] ? '<i class="mm-ic">' . glb_icon($item['icon']) . '</i>' : '', glb_text($item['label']), $item['text'] ? '<small>' . glb_text($item['text']) . '</small>' : '');
};
?>
<div data-header data-part="header" class="navbar tpl-navbar mm" role="banner">
  <?php get_template_part('parts/logo'); ?>
  <nav aria-label="<?php echo glb_word('Main', true); ?>" id="menu" class="nav-menu tpl-menu">
    <?php foreach ($header['menu'] as $i => $group) :
        $links = $group['links'] ?? [];
        $card = $group['card'] ?? [];
        $url = $group['url'] ? glb_url($group['url']) : '';
        $current = ($url && $url === $here) || in_array($here, array_map(fn($item) => glb_url($item['url']), $links), true);
        // Links with a column title are set in columns, one after the other
        $columns = [];
        foreach ($links as $item) { if (!$columns || !empty($item['column'])) $columns[] = []; $columns[count($columns) - 1][] = $item; }
        $multi = count($columns) > 1;
        $plain = esc_attr(wp_strip_all_tags($group['label']));
    ?>
    <div<?php if ($links) echo ' data-menu-group'; ?> class="nav-drop<?php echo ($links ? ' mm-item' : '') . ($current ? ' is-current' : '') . glb_hide($group['hide'] ?? []); ?>">
      <?php if ($url || !$links) : ?><a href="<?php echo esc_url($url ?: home_url('/')); ?>" class="nav-link mm-trigger"><?php echo glb_text($group['label']); ?></a>
      <?php else : ?><button type="button" class="nav-link mm-trigger" aria-expanded="false" aria-controls="mm-<?php echo $i; ?>"><?php echo glb_text($group['label']); ?></button><?php endif; ?>
      <?php if ($links) : ?>
      <button type="button" class="nav-drop-toggle" aria-expanded="false" aria-controls="mm-<?php echo $i; ?>" aria-label="<?php echo glb_word('Show', true); ?> <?php echo $plain; ?> <?php echo glb_word('pages', true); ?>"></button>
      <div class="nav-drop-panel mm-panel" id="mm-<?php echo $i; ?>"><div class="mm-in<?php echo empty($card['show']) ? (empty($group['help']) ? ' mm-only' : ' mm-nocard') : (empty($group['help']) ? ' is-wide' : ''); ?>">
        <?php if (!empty($card['show'])) : ?>
        <a class="mm-feat" href="<?php echo esc_url(glb_url($card['url'])); ?>"><span class="mm-photo"><?php if ($card['image']) : ?><img src="<?php echo esc_url(glb_url($card['image'])); ?>" width="<?php echo (int) $card['width'] ?: 500; ?>" height="<?php echo (int) $card['height'] ?: 375; ?>" alt="<?php echo esc_attr($card['alt']); ?>" loading="lazy" decoding="async" data-mm-photo><?php endif; ?></span><span class="mm-feat-t"><small><?php echo glb_text($group['label']); ?></small><b data-mm-ft><?php echo glb_text($card['title']); ?></b><span data-mm-fd><?php echo glb_text($card['text']); ?></span><em><?php echo glb_text($header['explore']) . " $arrow"; ?></em></span></a>
        <?php endif; ?>
        <div class="mm-links<?php echo $multi ? ' is-multi' : (count($links) > 4 ? ' is-two' : ''); ?>"><?php foreach ($columns as $column) {
            if ($multi) echo '<div class="mm-col"><p class="mm-h">' . glb_text($column[0]['column'] ?? '') . '</p>';
            array_map($link, $column);
            if ($multi) echo '</div>';
        } ?></div>
        <?php if (!empty($group['help'])) : ?>
        <div class="mm-cta"><p class="mm-h"><?php echo glb_text($help['title']); ?></p><p><?php echo glb_text($help['text']); ?></p><?php if ($help['label']) : ?><a href="<?php echo esc_url(glb_url($help['url'])); ?>" class="mm-btn"><?php echo glb_text($help['label']) . $arrow; ?></a><?php endif; ?><?php if ($help['points']) : ?><ul><?php foreach ($help['points'] as $point) echo '<li>' . glb_text($point['label']) . '</li>'; ?></ul><?php endif; ?></div>
        <?php endif; ?>
      </div></div>
      <?php endif; ?>
    </div>
    <?php endforeach; ?>
    <span class="mm-ind" aria-hidden="true"></span>
    <?php get_template_part('parts/social', null, ['place' => 'menu']); ?>
  </nav>
  <div class="nav-actions"><?php get_template_part('parts/chat', null, ['place' => 'bar']); ?><?php get_template_part('parts/social', null, ['place' => 'bar']); ?><?php if ($button['label']) : ?><a href="<?php echo esc_url(glb_url($button['url'])); ?>" data-part="button" class="mm-quote tpl-nav-quote"><?php echo glb_text($button['label']) . $arrow; ?></a><?php endif; ?><button class="nav-menu-button" type="button" aria-label="<?php echo glb_word('Menu', true); ?>" aria-expanded="false" data-burger><span></span><span></span><span></span></button></div>
</div>
