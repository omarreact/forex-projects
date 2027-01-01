<?php
/**
 * Header: glass bar with logo, menu and button. Everything comes from Site Panel > Header.
 * Each menu item opens a panel: services (photo card with the pages below it), then ordinary links.
 */
defined('ABSPATH') || exit;
$header = glf_get('header');
$bar = $header['bar'];
$button = $header['button'];
$name = 'text-body font-medium leading-[1.1em] whitespace-nowrap text-midnight transition-colors duration-300 in-clear:text-white max-lg:text-[1.15rem] max-lg:font-semibold max-lg:text-midnight lg:group-not-clear/navbar:in-here:text-cobalt lg:group-not-clear/navbar:in-on:text-cobalt lg:in-clear:in-on:text-amber lg:in-clear:group-hover/nav-link:text-white lg:group-hover/nav-link:text-cobalt lg:tracking-normal';
$top = 'group/nav-link inline-flex min-h-12 items-center text-midnight cursor-pointer transition-colors duration-300 in-clear:text-white max-lg:flex max-lg:min-h-12 max-lg:flex-1 max-lg:text-left max-lg:text-midnight';
$row = 'relative flex items-center gap-[.15rem] lg:static max-lg:flex-wrap max-lg:justify-between max-lg:gap-0 max-lg:border-b max-lg:border-b-rule';
$icon = 'inline size-[1.35rem] align-baseline';
?>
<header data-header data-part="header" class="group/navbar fixed inset-x-0 top-[.9rem] text-base leading-[1.5rem] z-300 pointer-events-none max-lg:top-[.65rem]<?php if (!is_singular('post')) echo ' is-clear'; ?>">
  <div class="mx-auto w-[min(84rem,100%_-_2rem)] max-lg:w-[calc(100%_-_1.25rem)]">
    <div data-bar class="relative border border-white/75 rounded-4xl bg-white/70 py-[.55rem] pr-[.6rem] pl-[1.15rem] pointer-events-auto [backdrop-filter:blur(18px)_saturate(1.7)] shadow-[0_0_0_1px_#0A103312,0_14px_36px_#0A103324,inset_0_1px_0_#FFFFFFE6] transition-[background,border-color,box-shadow] duration-350 in-clear:border-white/30 in-clear:bg-white/12 in-clear:shadow-[0_14px_36px_#04081E47,inset_0_1px_0_#FFFFFF47] max-lg:in-menu:bg-white/94">
      <div class="flex items-center justify-between gap-[1.2rem] max-[24rem]:gap-2 will-change-[transform,opacity] lg:will-change-auto">
        <?php get_template_part('parts/logo'); ?>
        <nav aria-label="<?php echo glf_word('Main', true); ?>" id="menu" class="flex items-center gap-[clamp(1.1rem,2.4vw,2.4rem)] max-lg:in-menu:flex max-lg:absolute max-lg:hidden max-lg:top-[calc(100%_+_1.1rem)] max-lg:right-[calc(-1px_-_.6rem)] max-lg:left-[calc(-1px_-_1.15rem)] max-lg:max-h-[calc(100dvh_-_6.5rem)] max-lg:flex-col max-lg:items-stretch max-lg:gap-0 max-lg:overscroll-contain max-lg:overflow-auto max-lg:border max-lg:border-line max-lg:rounded-4xl max-lg:bg-white max-lg:px-4 max-lg:py-2 max-lg:shadow-[0_22px_44px_#1111111F]">
        <?php foreach ($header['menu'] as $i => $group) :
            $services = $group['services'] ?? [];
            $links = $group['links'] ?? [];
            $hide = glf_hide($group['hide'] ?? []);
            if (!$services && !$links) : ?>
          <div class="<?php echo $row . $hide; ?>" data-menu-item><a href="<?php echo esc_url(glf_url($group['url'] ?: '/')); ?>" class="<?php echo $top; ?>"><span class="<?php echo $name; ?>"><?php echo glf_text($group['label']); ?></span></a></div>
          <?php continue; endif;
            $count = min(4, count($services) + ($links ? 1 : 0));
            $pair = $count < 3 ? ' lg:grid lg:grid-cols-[1fr_1fr] lg:gap-y-[.1rem] lg:gap-x-3 lg:content-start' : '';
            $plain = esc_attr(wp_strip_all_tags($group['label']));
        ?>
          <div data-menu-group class="<?php echo $row . $hide; ?>">
            <button type="button" aria-expanded="false" aria-controls="fm-<?php echo $i; ?>" class="<?php echo $top; ?>"><span class="<?php echo $name; ?>"><?php echo glf_text($group['label']); ?></span></button>
            <button type="button" aria-expanded="false" aria-controls="fm-<?php echo $i; ?>" aria-label="<?php echo glf_word('Show', true); ?> <?php echo $plain; ?> <?php echo glf_word('pages', true); ?>" tabindex="-1" class="relative size-4 min-w-6 min-h-6 text-midnight cursor-pointer transition-colors duration-300 in-clear:text-white after:absolute after:top-[40%] after:left-1/2 after:size-[.33rem] after:border-r-[1.5px] after:border-b-[1.5px] after:transform-[translate(-50%,-50%)_rotate(45deg)] after:box-content max-lg:size-12 max-lg:shrink-0 max-lg:basis-12 max-lg:text-midnight lg:min-h-10 lg:transition-transform lg:duration-250 lg:in-on:transform-[rotate(180deg)]"></button>
            <div id="fm-<?php echo $i; ?>" class="menu-panel">
              <div data-links class="lg:max-[1200px]:gap-[1.1rem] lg:max-[1200px]:p-[1.1rem] lg:grid lg:grid-cols-<?php echo $count; ?> lg:gap-7 lg:px-6 lg:pt-6 lg:pb-[1.6rem]">
                <?php foreach ($services as $k => $service) : ?>
                <div data-service class="group/sub<?php if ($k) echo ' max-lg:border-t max-lg:border-t-mist'; echo glf_hide($service['hide'] ?? []); ?>">
                  <div class="lg:mb-[.7rem] max-lg:flex max-lg:items-center">
                    <a href="<?php echo esc_url(glf_url($service['url'])); ?>" class="group/hub menu-card">
                      <?php if ($service['image']) : ?><img data-src="<?php echo esc_url(glf_url($service['image'])); ?>" width="<?php echo (int) $service['width'] ?: 500; ?>" height="<?php echo (int) $service['height'] ?: 375; ?>" alt="" loading="lazy" decoding="async" class="inline-block w-full font-sans max-lg:hidden lg:absolute lg:inset-0 lg:h-full lg:-z-2 lg:object-cover lg:transition-transform lg:duration-700 lg:ease-glide lg:group-hover/hub:transform-[scale(1.05)]"><?php endif; ?>
                      <?php if ($service['icon']) : ?><i class="font-sans text-amber max-lg:group-aria-[current]/hub:bg-cobalt max-lg:group-aria-[current]/hub:text-white max-lg:grid max-lg:size-[2.1rem] max-lg:shrink-0 max-lg:place-items-center max-lg:rounded-lg max-lg:bg-mist max-lg:text-cobalt lg:leading-none"><?php echo glf_icon($service['icon'], $icon); ?></i><?php endif; ?>
                      <b class="font-sans text-[1.12rem] font-semibold leading-[1.25] lg:max-[1200px]:text-base lg:text-white max-lg:text-[1.05rem] max-lg:leading-[1.3]"><?php echo glf_text($service['label']); ?></b>
                    </a>
                    <?php if ($service['links']) : ?><button type="button" aria-expanded="false" aria-label="<?php echo glf_word('Show', true); ?> <?php echo esc_attr(wp_strip_all_tags($service['label'])); ?> <?php echo glf_word('pages', true); ?>" data-unfold class="menu-more"></button><?php endif; ?>
                  </div>
                  <?php if ($service['links']) : ?>
                  <div class="max-lg:group-not-unfold/sub:hidden<?php echo $pair; ?> max-lg:pb-2"><?php foreach ($service['links'] as $link) printf('<a href="%s" class="menu-link %s">%s</a>', esc_url(glf_url($link['url'])), trim(glf_hide($link['hide'] ?? [])), glf_text($link['label'])); ?></div>
                  <?php endif; ?>
                </div>
                <?php endforeach; ?>
                <?php if ($links) : ?>
                <div class="<?php echo trim($pair) . ($services ? ' max-lg:border-t max-lg:border-t-mist' : ''); ?>">
                  <?php foreach ($links as $link) : ?>
                  <a href="<?php echo esc_url(glf_url($link['url'])); ?>" class="group/link menu-item<?php echo glf_hide($link['hide'] ?? []); ?>">
                    <?php if ($link['icon']) : ?><i class="grid size-11 shrink-0 place-items-center rounded-xl bg-mist font-sans text-cobalt transition-colors group-aria-[current]/link:bg-cobalt group-aria-[current]/link:text-white group-hover/link:bg-cobalt group-hover/link:text-white max-lg:size-[2.1rem] max-lg:rounded-lg"><?php echo glf_icon($link['icon'], 'size-[1.35rem]'); ?></i><?php endif; ?>
                    <span class="min-w-0 font-sans"><b class="block text-base font-semibold leading-[1.3] text-midnight"><?php echo glf_text($link['label']); ?></b><?php if ($link['text']) : ?><small class="block mt-[.15rem] text-sm leading-[1.4] text-slate max-lg:hidden"><?php echo glf_text($link['text']); ?></small><?php endif; ?></span>
                  </a>
                  <?php endforeach; ?>
                </div>
                <?php endif; ?>
              </div>
              <?php if (!empty($group['bar'])) : ?>
              <div class="flex max-lg:hidden lg:items-center lg:justify-between lg:gap-4 lg:border-t lg:border-t-line lg:rounded-b-4xl lg:bg-mist-light lg:px-6 lg:py-[.85rem] lg:text-[.98rem] lg:text-slate">
                <p class="text-current lg:flex lg:items-center lg:gap-[.55rem] lg:text-inherit"><?php echo glf_icon('question', "$icon lg:text-cobalt") . glf_text($bar['text']); ?> <?php if ($bar['link']) : ?><a href="<?php echo esc_url(glf_url($bar['link_url'])); ?>" data-extra class="text-current lg:font-semibold lg:text-cobalt lg:hover:underline"><?php echo glf_text($bar['link']); ?></a><?php endif; ?></p>
                <?php if ($bar['label']) : ?><a href="<?php echo esc_url(glf_url($bar['url'])); ?>" class="group/quote text-current lg:inline-flex lg:min-h-10 lg:items-center lg:gap-2 lg:font-semibold lg:text-cobalt"><?php echo glf_text($bar['label']) . glf_icon('arrow', "$icon lg:transition-transform lg:group-hover/quote:transform-[translateX(4px)]"); ?></a><?php endif; ?>
              </div>
              <?php endif; ?>
            </div>
          </div>
        <?php endforeach; ?>
          <?php if ($button['label']) : ?><a href="<?php echo esc_url(glf_url($button['url'])); ?>" data-part="menu-button" class="hidden text-current max-[560px]:flex max-[560px]:mt-[.9rem] max-[560px]:mb-2 max-[560px]:min-h-12 max-[560px]:items-center max-[560px]:justify-center max-[560px]:gap-[.6rem] max-[560px]:rounded-lg max-[560px]:bg-cobalt max-[560px]:font-semibold max-[560px]:text-white"><?php echo glf_text($button['label']) . glf_icon('arrow', 'inline size-[1.5em] align-baseline'); ?></a><?php endif; ?>
          <?php get_template_part('parts/social', null, ['place' => 'menu']); ?>
        </nav>
        <div class="flex items-center gap-[.6rem]">
          <?php get_template_part('parts/chat', null, ['place' => 'bar']); ?><?php get_template_part('parts/social', null, ['place' => 'bar']); ?>
          <?php if ($button['label']) : ?>
          <a href="<?php echo esc_url(glf_url($button['url'])); ?>" data-part="button" class="flex max-w-full max-h-14 items-center gap-4 rounded-sm bg-cobalt py-2 pr-2 pl-6 lg:max-[1120px]:gap-2 lg:max-[1120px]:pl-4 whitespace-nowrap text-current max-[768px]:py-[.4rem] max-[768px]:pr-[.4rem] max-[768px]:pl-4 max-[560px]:hidden">
            <div class="text-[1.25rem] leading-[1.4em] text-white lg:max-[1120px]:text-base max-[768px]:text-base"><?php echo glf_text($button['label']); ?></div>
            <div class="flex size-10 items-center justify-center rounded-[3px] bg-white/18 max-[768px]:size-[2.2rem]">
              <svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 24 24" fill="none" class="size-6 text-white" aria-hidden="true">
                <path fill-rule="evenodd" clip-rule="evenodd" d="M15.5303 6.46875L21.0607 11.999L15.5304 17.5294L14.4697 16.4688L18.1894 12.749L4 12.7491L4 11.2491L18.1894 11.249L14.4697 7.52941L15.5303 6.46875Z" fill="currentColor"/>
              </svg>
            </div>
          </a>
          <?php endif; ?>
          <button type="button" aria-expanded="false" aria-label="<?php echo glf_word('Menu', true); ?>" data-burger class="hidden size-[2.6rem] flex-col justify-center gap-[.28rem] border border-grey rounded-full bg-white p-3 cursor-pointer max-lg:flex max-lg:size-11 max-lg:min-w-11 max-lg:min-h-11 max-lg:rounded-2xl"><span class="block w-full h-0.5 bg-black-soft"></span><span class="block w-full h-0.5 bg-black-soft"></span><span class="block w-full h-0.5 bg-black-soft"></span></button>
        </div>
      </div>
    </div>
  </div>
</header>
