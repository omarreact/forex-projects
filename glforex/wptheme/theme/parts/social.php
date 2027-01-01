<?php
/**
 * Social links with their icons: in the header ("bar"), in the menu on phones ("menu") and in the footer ("foot").
 * The list is in Site Panel > Header or Footer > Social links. In the header, scripts/social.js puts what has no room behind "+".
 */
defined('ABSPATH') || exit;
$place = $args['place'];
$look = $place === 'foot' ? glf_get('footer.social_look') : '';
$links = glf_social_links($place === 'foot' ? 'foot' : 'bar');
if (!$links) return;
?>
<div data-part="<?php echo $place; ?>-social" class="sl sl-<?php echo $place . ($look ? " is-$look" : ''); ?>"<?php if ($place === 'bar') echo ' data-social'; ?>>
  <?php foreach ($links as $item) : ?>
  <a href="<?php echo esc_url($item['url']); ?>"<?php if ($item['away']) echo ' target="_blank" rel="noopener"'; ?><?php if (!$look) echo ' title="' . esc_attr($item['label']) . '"'; ?> aria-label="<?php echo esc_attr($item['label'] . ($item['away'] ? ', ' . glf_word('opens in a new tab', true) : '')); ?>" <?php if ($look !== 'text') echo 'style="' . esc_attr($item['style']) . '" '; ?>class="<?php echo $look === 'text' ? 'font-semibold text-midnight hover:text-cobalt' : 'sl-link'; ?>"><?php if ($look !== 'text') echo $item['icon']; if ($look) echo '<span>' . esc_html($item['label']) . '</span>'; ?></a>
  <?php endforeach; ?>
  <?php if ($place === 'bar') : ?>
  <details class="sl-more" hidden><summary aria-label="<?php echo glf_word('More links', true); ?>"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary><div class="sl-pop"></div></details>
  <?php endif; ?>
</div>
