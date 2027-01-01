<?php
/**
 * Header: bar with logo, menu and button. Everything comes from Site Panel > Header.
 * Each menu item opens a panel: services with the pages below them, a box beside them, and a line at the bottom.
 */
defined('ABSPATH') || exit;
$header = fxb_get('header');
$button = $header['button'];
$second = $header['second'];
$card = $header['card'];
$news = in_array('blog', array_column($header['menu'], 'side'), true) ? get_posts(['numberposts' => 3, 'meta_key' => '_thumbnail_id']) : [];
$group_class = 'group/menu relative flex items-center gap-[.15rem] xl:static max-xl:block max-xl:flex-wrap max-xl:justify-between max-xl:gap-0 max-xl:border-b max-xl:border-b-menu-rule xl:on:after:absolute xl:on:after:inset-x-0 xl:on:after:top-full xl:on:after:h-2.5';
$name_icon = 'inline size-5 max-xl:size-[1.45rem] max-xl:text-sky xl:hidden max-xl:in-on:text-cyan';
$foot_link = 'inline-flex min-h-11 items-center gap-[.55rem] font-semibold max-xl:min-h-12 max-xl:grow max-xl:justify-between max-xl:rounded-md max-xl:bg-tile max-xl:px-4';
$line = 'block w-full h-0.5 bg-white max-xl:[transition:transform_.25s,opacity_.2s]';
?>
<header data-header data-part="header" class="sticky -top-2.5 pt-6 text-base leading-[1.2rem] text-frost z-300 max-[992px]:mx-4 max-[992px]:pt-[1.2rem] max-[768px]:mx-3.5 max-[768px]:pt-[1.0499rem] max-[768px]:text-[.875rem] max-[768px]:leading-[1.05rem] max-[480px]:mx-3 max-[480px]:pt-[.899rem] max-[480px]:text-[.75rem] max-[480px]:leading-[.9rem]">
  <div data-bar class="mx-auto w-full max-w-324 border border-menu-line rounded-[.75rem] bg-menu/82 p-3 backdrop-blur-[18px] transition-[background,box-shadow] duration-250 in-menu:bg-menu in-menu:shadow-[0_16px_40px_#03081080] in-raised:bg-menu in-raised:shadow-[0_16px_40px_#03081080] xl:relative min-[992px]:max-w-[min(1296px,100%_-_2rem)] max-[992px]:rounded-[.6rem] max-[992px]:p-[.6rem] max-[768px]:rounded-[.5249rem] max-[768px]:p-[.5249rem] max-[480px]:rounded-[.449rem] max-[480px]:p-[.449rem]">
    <div class="flex items-center justify-between max-xl:relative">
      <?php get_template_part('parts/logo'); ?>
      <nav aria-label="<?php echo fxb_word('Main', true); ?>" id="menu" class="flex items-center gap-10 max-xl:in-menu:block max-xl:in-menu:animate-[menu-in_.22s_ease-out] max-xl:absolute max-xl:hidden max-xl:inset-x-[-.65rem] max-xl:top-[calc(100%_+_1.1rem)] max-xl:max-h-[calc(100dvh_-_7rem)] max-xl:overscroll-contain max-xl:overflow-auto max-xl:border max-xl:border-menu-line max-xl:rounded-xl max-xl:bg-menu max-xl:p-2 max-xl:z-300 max-xl:shadow-[0_30px_60px_#02060DB3] max-[992px]:shrink-0 max-[992px]:flex-col max-[992px]:gap-8 max-[768px]:gap-7 max-[480px]:gap-6">
        <div data-menu-row class="flex items-center gap-[.35rem] max-xl:flex-col max-xl:items-stretch max-xl:gap-0 max-[992px]:justify-center">
          <?php foreach ($header['menu'] as $i => $group) :
              $services = $group['services'] ?? [];
              $side = $group['side'] ?? '';
              $foot = $group['foot'] ?? [];
              $hide = fxb_hide($group['hide'] ?? []);
              $label = '<span class="font-sans max-xl:flex-1">' . fxb_text($group['label']) . '</span>';
              $icon = empty($group['icon']) ? '' : fxb_icon($group['icon'], $name_icon);
              if (!$services && !$side) : ?>
          <div class="<?php echo $group_class . $hide; ?>" data-menu-item><a href="<?php echo esc_url(fxb_url($group['url'] ?: '/')); ?>" class="menu-name after:hidden"><?php echo $icon . $label; ?></a></div>
              <?php continue; endif;
              $last = count($services) - 1;
              $columns = $side ? 'xl:grid-cols-[1fr_1fr]' : 'xl:grid-cols-' . max(1, min(4, count($services)));
          ?>
          <div data-menu-group class="<?php echo $group_class . $hide; ?>">
            <button type="button" aria-expanded="false" aria-controls="mg-<?php echo $i; ?>" class="menu-name"><?php echo $icon . $label; ?></button>
            <div id="mg-<?php echo $i; ?>" data-links class="menu-panel">
              <div class="<?php if ($side) echo 'xl:grid xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] xl:gap-6 '; ?>xl:px-6 xl:pt-7 xl:pb-6">
                <div class="grid gap-x-4 max-xl:sm:grid-cols-[1fr_1fr] <?php echo $columns; ?> max-xl:gap-y-6 max-xl:gap-x-5">
                  <?php foreach ($services as $k => $service) : ?>
                  <div class="menu-column<?php echo ['', ' xl:after:[animation-delay:.22s]', ' xl:after:[animation-delay:.44s]', ''][$k] ?? ''; if ($k === $last) echo ' xl:before:hidden xl:after:hidden'; echo fxb_hide($service['hide'] ?? []); ?>">
                    <a href="<?php echo esc_url(fxb_url($service['url'])); ?>" class="group/service menu-service">
                      <i class="menu-tile"><?php if ($service['icon']) echo fxb_icon($service['icon'], 'size-5 xl:size-[1.45rem]'); ?></i>
                      <b class="font-heading text-lg font-medium leading-[1.25] max-xl:self-end"><?php echo fxb_text($service['label']); ?></b>
                      <small class="text-sm leading-[1.42] text-steel xl:mt-[.3rem] xl:min-h-[2.6rem] max-xl:self-start"><?php echo fxb_text($service['text']); ?></small>
                    </a>
                    <?php if ($service['links']) : ?>
                    <ul class="max-xl:mt-[.35rem] max-xl:ml-[1.35rem] max-xl:border-l-2 max-xl:border-l-wire max-xl:pl-3 xl:border-t xl:border-t-menu-rule xl:pt-2">
                      <?php foreach ($service['links'] as $link) : ?>
                      <li class="max-xl:relative max-xl:before:absolute max-xl:before:top-1/2 max-xl:before:-left-3 max-xl:before:w-[.6rem] max-xl:before:h-0.5 max-xl:before:bg-wire<?php echo fxb_hide($link['hide'] ?? []); ?>"><a href="<?php echo esc_url(fxb_url($link['url'])); ?>" class="group/link menu-item"><?php if (!empty($link['icon'])) echo fxb_icon($link['icon'], 'menu-icon'); ?><span><?php echo fxb_text($link['label']); ?></span></a></li>
                      <?php endforeach; ?>
                    </ul>
                    <?php endif; ?>
                  </div>
                  <?php endforeach; ?>
                </div>
                <?php if ($side === 'card') : ?>
                <a href="<?php echo esc_url(fxb_url($card['url'])); ?>" data-extra class="group/days flex flex-col rounded-lg bg-blue p-[1.4rem] text-white xl:min-h-full max-xl:mt-6 max-xl:p-5">
                  <b class="font-heading text-[1.4rem] font-medium leading-[1.2]"><?php echo fxb_text($card['title']); ?></b>
                  <small class="text-sm leading-[1.4] text-ice-soft"><?php echo fxb_text($card['text']); ?></small>
                  <span class="relative grid my-auto grid-cols-[1fr_1fr] gap-4 py-[1.4rem]">
                    <u class="absolute top-[2.7rem] left-[1.35rem] w-1/2 h-0.5 bg-[repeating-linear-gradient(90deg,#FFFFFF_0px,#FFFFFF_7px,transparent_7px,transparent_13px)]"></u>
                    <?php foreach ($card['steps'] as $step) : ?>
                    <span class="relative grid gap-[.1rem] font-semibold leading-[1.35]"><i class="grid mb-2 size-[2.7rem] place-items-center rounded-full bg-white text-blue"><?php echo fxb_icon($step['icon'], 'size-5'); ?></i><?php echo fxb_text($step['label']); ?><small class="text-sm font-normal leading-[1.4] text-ice-soft"><?php echo fxb_text($step['text']); ?></small></span>
                    <?php endforeach; ?>
                  </span>
                  <em class="inline-flex items-center gap-[.45rem] font-semibold"><?php echo fxb_text($card['link']) . fxb_icon('arrow', 'size-5 transition-transform group-hover/days:transform-[translateX(4px)]'); ?></em>
                </a>
                <?php elseif ($side === 'blog' && $news) : ?>
                <div class="flex flex-col gap-[.35rem] rounded-lg bg-menu-post px-[.8rem] py-[1.4rem] xl:min-h-full max-xl:mt-6 max-xl:px-[.6rem] max-xl:py-[1.1rem]">
                  <b class="px-[.6rem] pb-[.4rem] font-heading text-lg font-medium leading-[1.25]"><?php echo fxb_text($header['news']); ?></b>
                  <?php foreach ($news as $post) : ?>
                  <a href="<?php echo esc_url(get_permalink($post)); ?>" class="group/a flex min-h-13 items-center gap-3 rounded-sm px-[.6rem] py-[.4rem] text-[.9688rem] leading-[1.35] text-cloud hover:bg-menu-hover-light hover:text-white">
                    <span class="frame h-[3.6rem] shrink-0 basis-20 rounded-sm aspect-16/10"><?php echo get_the_post_thumbnail($post, 'large', ['class' => 'photo', 'alt' => '', 'loading' => 'lazy', 'sizes' => '96px']); ?></span>
                    <span class="flex-1"><?php echo esc_html(get_the_title($post)); ?></span>
                    <?php echo fxb_icon('arrow', 'size-5 opacity-50 group-hover/a:text-cyan group-hover/a:opacity-100'); ?>
                  </a>
                  <?php endforeach; ?>
                </div>
                <?php endif; ?>
              </div>
              <?php if (!empty($foot['show'])) : ?>
              <div data-extra class="flex gap-y-4 gap-x-7 border-t border-menu-rule pt-[.8rem] xl:items-center xl:rounded-b-[13px] xl:bg-menu-foot xl:pr-6 xl:pb-[.8rem] xl:pl-[2.1rem] max-xl:mt-6 max-xl:flex-wrap max-xl:gap-[.6rem] max-xl:pt-[1.1rem]">
                <span class="inline-flex items-center gap-[.55rem] text-steel xl:mr-auto xl:text-base max-xl:grow max-xl:basis-full"><?php if ($foot['icon']) echo fxb_icon($foot['icon'], 'size-5 text-cyan'); echo fxb_text($foot['text']); ?></span>
                <?php if ($foot['link']) : ?><a href="<?php echo esc_url(fxb_url($foot['link_url'])); ?>" class="<?php echo $foot_link; ?> xl:hover:text-cyan"><?php echo fxb_text($foot['link']) . fxb_icon('arrow', 'size-5'); ?></a><?php endif; ?>
                <?php if ($foot['label']) : ?><a href="<?php echo esc_url(fxb_url($foot['url'])); ?>" class="<?php echo $foot_link; ?> rounded-[9px] bg-blue px-[1.1rem] xl:hover:bg-cyan xl:hover:text-ink"><?php echo fxb_text($foot['label']) . fxb_icon('arrow', 'size-5'); ?></a><?php endif; ?>
              </div>
              <?php endif; ?>
            </div>
          </div>
          <?php endforeach; ?>
          <?php if ($button['label'] || $second['label']) : ?>
          <div data-part="menu-button" class="hidden max-xl:grid max-xl:grid-cols-[1.4fr_1fr] max-xl:gap-[.6rem] max-xl:px-1 max-xl:pt-[.9rem] max-xl:pb-1 max-xl:sm:grid-cols-[1fr_1fr]">
            <?php $phone = 'inline-flex items-center gap-[.55rem] font-semibold max-xl:min-h-13 max-xl:justify-center max-xl:border max-xl:rounded-md max-xl:text-base'; ?>
            <?php if ($button['label']) : ?><a href="<?php echo esc_url(fxb_url($button['url'])); ?>" class="<?php echo $phone; ?> max-xl:border-cyan max-xl:bg-cyan max-xl:text-night"><?php if ($button['icon']) echo fxb_icon($button['icon'], 'size-5'); echo fxb_text($button['label']); ?></a><?php endif; ?>
            <?php if ($second['label']) : ?><a href="<?php echo esc_url(fxb_url($second['url'])); ?>" class="<?php echo $phone; ?> max-xl:border-slate"><?php if ($second['icon']) echo fxb_icon($second['icon'], 'size-5'); echo fxb_text($second['label']); ?></a><?php endif; ?>
          </div>
          <?php endif; ?>
          <?php get_template_part('parts/social', null, ['place' => 'menu']); ?>
        </div>
      </nav>
      <div class="flex items-center gap-3 max-xl:ml-auto">
        <?php get_template_part('parts/chat', null, ['place' => 'bar']); ?><?php get_template_part('parts/social', null, ['place' => 'bar']); ?>
        <div data-part="button" class="max-[992px]:hidden">
          <?php if ($button['label']) : ?><a href="<?php echo esc_url(fxb_url($button['url'])); ?>" class="inline-flex max-w-full min-h-12 items-center justify-center rounded-md bg-cyan px-[1.3rem] text-white backdrop-blur-[50px]"><div class="font-heading font-medium leading-[1.5em] text-night"><?php echo fxb_text($button['label']); ?></div></a><?php endif; ?>
        </div>
      </div>
      <button type="button" aria-expanded="false" aria-label="<?php echo fxb_word('Menu', true); ?>" data-burger class="hidden size-[2.6rem] flex-col justify-center gap-[.3rem] border border-white/15 rounded-[.7rem] bg-white/10 p-[.65rem] cursor-pointer max-xl:flex max-xl:ml-[.8rem] max-xl:size-11 max-xl:min-w-11 max-xl:min-h-11"><span class="<?php echo $line; ?> max-xl:in-menu:transform-[translateY(calc(2px_+_.3rem))_rotate(45deg)]"></span><span class="<?php echo $line; ?> max-xl:in-menu:opacity-0"></span><span class="<?php echo $line; ?> max-xl:in-menu:transform-[translateY(calc(-2px_-_.3rem))_rotate(-45deg)]"></span></button>
    </div>
  </div>
</header>
