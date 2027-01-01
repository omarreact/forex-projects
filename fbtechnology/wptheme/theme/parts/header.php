<?php
/** Header: logo, menu with a wide panel per group, button. Everything comes from Site Panel > Header. */
defined('ABSPATH') || exit;
$header = fbt_get('header');
$help = $header['help'];
?>
<header data-part="header" class="fixed inset-x-0 top-0 z-50 bg-white shadow-[0_1px_0_#E3E7EE,0_6px_18px_#0E1A3A0F] lg:absolute lg:shadow-none">
  <div class="relative mx-auto flex items-center justify-between gap-6 max-[28rem]:gap-3 max-[22rem]:gap-2 px-5 max-[22rem]:px-4 py-[.9rem] lg:w-[min(77rem,100%-3.75rem)] lg:px-0" data-menu>
    <?php get_template_part('parts/logo'); ?>

    <nav class="hidden max-lg:absolute max-lg:inset-x-5 max-lg:top-full max-lg:mt-2 max-lg:max-h-[calc(100dvh-7rem)] max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:rounded-2xl max-lg:border max-lg:border-line max-lg:bg-white max-lg:p-4 max-lg:shadow-xl max-lg:on:block lg:flex lg:gap-1.5" id="menu" aria-label="<?php echo fbt_word('Main', true); ?>">
    <?php foreach ($header['menu'] as $i => $group) :
        $card = $group['card'] ?? [];
        $has_card = !empty($card['show']);
        $has_help = !empty($group['help']);
        $frame = $has_card && $has_help ? 'lg:grid-cols-[17rem_1fr_14.5rem]' : ($has_card ? 'lg:grid-cols-[17rem_1fr]' : ($has_help ? 'lg:grid-cols-[1fr_14.5rem]' : ''));
        $two = (int) ($group['columns'] ?? 2) === 2;
        $title = 'flex min-h-12 grow items-center font-medium text-navy lg:text-base lg:font-normal lg:group-on:text-emerald lg:group-data-here:text-emerald';
    ?>
      <div class="group flex flex-wrap items-center border-line max-lg:not-last:border-b lg:px-2<?php echo fbt_hide($group['hide'] ?? []); ?>" data-group>
        <?php if ($group['url'] !== '' || !$group['links']) : ?>
        <a href="<?php echo esc_url(fbt_url($group['url'] ?: '/')); ?>" class="<?php echo $title; ?>"><?php echo fbt_text($group['label']); ?></a>
        <?php else : ?>
        <button type="button" class="<?php echo $title; ?> text-left" aria-expanded="false" aria-controls="menu-<?php echo $i; ?>"><?php echo fbt_text($group['label']); ?></button>
        <?php endif; ?>
        <?php if ($group['links']) : ?>
        <button type="button" class="grid size-12 place-items-center text-navy transition-transform group-on:rotate-180 lg:h-8 lg:w-6.5" aria-expanded="false" aria-controls="menu-<?php echo $i; ?>" aria-label="<?php echo fbt_word('Show', true); ?> <?php echo esc_attr(wp_strip_all_tags($group['label'])); ?> <?php echo fbt_word('pages', true); ?>"><?php echo fbt_icon('chevron', 'size-4'); ?></button>
        <div class="w-full pb-2.5 group-off:max-lg:hidden lg:absolute lg:inset-x-0 lg:top-full lg:z-1 lg:grid <?php echo $frame; ?> lg:gap-5 lg:rounded-2xl lg:border lg:border-line lg:bg-white lg:p-5 lg:shadow-[0_30px_60px_#0E1A3A2E] lg:transition-[opacity,translate,visibility] lg:group-off:invisible lg:group-off:-translate-y-1.5 lg:group-off:opacity-0" id="menu-<?php echo $i; ?>">
          <?php if ($has_card) : ?>
          <a href="<?php echo esc_url(fbt_url($card['url'])); ?>" class="group/card relative isolate hidden min-h-62 items-end overflow-hidden rounded-[10px] text-white [--heading:#fff] lg:flex">
            <?php if ($card['image']) : ?><img src="<?php echo esc_url(fbt_url($card['image'])); ?>" width="<?php echo (int) $card['width'] ?: 500; ?>" height="<?php echo (int) $card['height'] ?: 375; ?>" alt="<?php echo esc_attr($card['alt']); ?>" loading="lazy" class="absolute inset-0 -z-1 size-full object-cover transition-transform duration-600 group-hover/card:scale-105"><?php endif; ?>
            <span class="absolute inset-0 -z-1 bg-linear-to-b from-navy/5 from-20% to-navy/93 to-78%"></span>
            <span class="p-[1.15rem] text-[.9rem] leading-[1.45] text-haze"><strong class="block text-[1.2rem] leading-tight"><?php echo fbt_text($card['title']); ?></strong><?php echo fbt_text($card['text']); ?></span>
          </a>
          <?php endif; ?>
          <div class="grid content-start gap-x-2 gap-y-1<?php if ($two) echo ' lg:grid-cols-2'; ?>" data-links>
          <?php foreach ($group['links'] as $link) : ?>
            <a href="<?php echo esc_url(fbt_url($link['url'])); ?>" class="group/link flex min-h-12 items-center gap-3 rounded-[10px] px-1 py-1.5 lg:items-start lg:gap-3.5 lg:p-3 lg:hover:bg-paper<?php echo fbt_hide($link['hide'] ?? []); ?>"><?php if ($link['icon']) : ?><span class="grid size-8.5 shrink-0 place-items-center rounded-lg bg-mint-pale text-emerald transition-colors group-hover/link:bg-emerald group-hover/link:text-white group-aria-[current]/link:bg-emerald group-aria-[current]/link:text-white lg:size-10.5"><?php echo fbt_icon($link['icon'], 'size-[1.35rem]'); ?></span><?php endif; ?><span class="text-sm leading-[1.4]"><strong class="block text-base leading-[1.3]"><?php echo fbt_text($link['label']); ?></strong><span class="mt-0.5 hidden lg:block"><?php echo fbt_text($link['text']); ?></span></span></a>
          <?php endforeach; ?>
          </div>
          <?php if ($has_help) : ?>
          <div class="hidden flex-col gap-2.5 rounded-[10px] bg-paper p-5 text-[.95rem] leading-normal lg:flex">
            <strong class="text-lead leading-[1.3]"><?php echo fbt_text($help['title']); ?></strong>
            <p><?php echo fbt_text($help['text']); ?></p>
            <?php if ($help['label']) : ?><a href="<?php echo esc_url(fbt_url($help['url'])); ?>" class="btn mt-auto min-h-12 px-4 text-[.95rem]"><?php echo fbt_text($help['label']) . fbt_icon('arrow'); ?></a><?php endif; ?>
          </div>
          <?php endif; ?>
        </div>
        <?php endif; ?>
      </div>
    <?php endforeach; ?>
      <?php get_template_part('parts/social', null, ['place' => 'menu']); ?>
    </nav>

    <div class="flex items-center gap-3 max-lg:ml-auto">
      <?php get_template_part('parts/chat', null, ['place' => 'bar']); ?><?php get_template_part('parts/social', null, ['place' => 'bar']); ?>
      <?php if ($header['button']['label']) : ?>
      <a href="<?php echo esc_url(fbt_url($header['button']['url'])); ?>" data-part="button" class="btn hidden min-h-[2.55rem] px-5 text-sm sm:inline-flex"><?php echo fbt_text($header['button']['label']); ?></a>
      <?php endif; ?>
    </div>
    <button type="button" class="grid size-11 shrink-0 place-items-center rounded-xl border border-line text-navy lg:hidden" aria-label="<?php echo fbt_word('Menu', true); ?>" aria-expanded="false" aria-controls="menu"><?php echo fbt_icon('menu'); ?></button>
  </div>
</header>
