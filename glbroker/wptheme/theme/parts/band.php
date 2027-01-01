<?php
/** The green band above the footer of every page. Site Panel > Call to action. A page can hide it in its own settings. */
defined('ABSPATH') || exit;
$band = glb_get('band');
$arrow = fn() => '<div class="button-icon"><img src="' . esc_url(glb_url(GLB_ARROWS[0])) . '" alt="" class="icon-16" loading="lazy"><img src="' . esc_url(glb_url(GLB_ARROWS[1])) . '" alt="" class="icon-16-dark" loading="lazy"></div>';
$pills = fn($more = '') => implode('', array_map(fn($item) => sprintf('<a class="cta-pill" href="%s"%s>%s%s</a>', esc_url(glb_url($item['url'])), $more, $item['icon'] ? '<i>' . glb_icon($item['icon']) . '</i>' : '', glb_text($item['label'])), $band['pills']));
?>
<section data-part="band" aria-label="<?php echo glb_word('Get started', true); ?>" class="section is-white tpl-cta"><div class="container"><div class="cta-panel cta-x" data-cta>
  <div class="dot-grid is-light"></div><i class="cta-spot" aria-hidden="true"></i>
  <?php if ($band['chips']) : ?><div class="cta-chips" aria-hidden="true"><?php foreach (array_slice($band['chips'], 0, 4) as $i => $chip) echo '<span class="cta-chip cta-c' . ($i + 1) . '">' . ($chip['icon'] ? '<i>' . glb_icon($chip['icon']) . '</i>' : '') . glb_text($chip['label']) . '</span>'; ?><img class="cta-logo" src="<?php echo esc_url(glb_url('/assets/brand/logo-icon-128.webp')); ?>" width="128" height="128" alt="" loading="lazy"></div><?php endif; ?>
  <div class="cta-content"><h2 class="heading-h1 is-white is-cta-width"><?php echo glb_text($band['title']); ?></h2>
    <?php if ($band['buttons']) : ?><div class="hero-buttons"><?php foreach ($band['buttons'] as $button) printf('<a href="%s" class="button-primary %s w-inline-block"><div>%s</div>%s</a>', esc_url(glb_url($button['url'])), $button['style'] === 'glass' ? 'tpl-btn-glass' : 'tpl-btn-accent', glb_text($button['label']), $arrow()); ?></div><?php endif; ?>
  </div>
  <?php if ($band['pills']) : ?><nav class="cta-marq" aria-label="<?php echo glb_word('Our services', true); ?>"><div class="cta-marq-in"><div class="cta-marq-set"><?php echo $pills(); ?></div><div class="cta-marq-set" aria-hidden="true"><?php echo $pills(' tabindex="-1"'); ?></div></div></nav><?php endif; ?>
</div></div></section>
