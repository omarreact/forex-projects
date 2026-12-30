<?php
/** Footer. Site Panel > Footer. Link groups are columns on wide screens and fold up on phones (site.js). */
defined('ABSPATH') || exit;
$footer = glf_get('footer');
$button = $footer['button'];
?>
<footer data-part="footer" class="bg-midnight bg-cover bg-position-[50%_center] pt-20 pb-8 text-base leading-[1.5rem] max-[768px]:pt-10 max-[480px]:pb-6">
  <div class="mx-auto w-full max-w-329 px-5 max-[768px]:px-4 max-[480px]:px-3">
    <div class="flex flex-col gap-y-8 max-[768px]:gap-y-[1.8rem]">
      <div data-part="foot-card" class="relative grid <?php if ($footer['groups']) echo 'grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] '; ?>flex-col items-start gap-y-10 gap-x-16 overflow-hidden rounded-[1rem] bg-white p-[clamp(1.5rem,3.4vw,3rem)] [container-type:inline-size] max-xl:grid-cols-1">
        <div class="relative flex items-center justify-between gap-8 z-2 max-[992px]:flex-col max-[992px]:items-start max-[768px]:gap-[1.8rem] max-[480px]:gap-4">
          <div class="flex max-w-136 flex-col items-start gap-4" data-part="foot-brand">
            <?php get_template_part('parts/logo', null, ['foot' => true]); ?>
            <?php if ($footer['blurb']) : ?><p class="leading-[1.55]" data-part="foot-blurb"><?php echo glf_text($footer['blurb']); ?></p><?php endif; ?>
            <?php if ($button['label']) : ?><a href="<?php echo esc_url(glf_url($button['url'])); ?>" data-part="foot-button" class="inline-flex min-h-12 items-center gap-[.6rem] rounded-sm bg-cobalt px-5 font-semibold text-white self-start transition-colors hover:bg-cobalt-dark"><?php echo glf_text($button['label']) . glf_icon('arrow', 'size-[1.5em]'); ?></a><?php endif; ?>
            <?php get_template_part('parts/chat', null, ['place' => 'foot']); ?>
            <?php if ($footer['social']) : ?>
            <ul class="flex flex-wrap gap-x-5 gap-y-2" data-part="foot-social">
              <?php foreach ($footer['social'] as $item) : ?>
              <li><a href="<?php echo esc_url(glf_url($item['url'])); ?>" class="font-semibold text-midnight hover:text-cobalt" target="_blank" rel="noopener"><?php echo glf_text($item['label']); ?></a></li>
              <?php endforeach; ?>
            </ul>
            <?php endif; ?>
          </div>
        </div>
        <?php if ($footer['groups']) : ?>
        <div data-footer-links class="grid grid-cols-4 gap-8 max-md:min-[768px]:grid-cols-2 max-[768px]:w-full max-[768px]:grid-cols-1 max-[768px]:gap-0">
          <?php foreach ($footer['groups'] as $group) : ?>
          <details open data-fold class="group flex min-w-0 flex-col gap-[.55rem] max-[768px]:block max-[768px]:w-full max-[768px]:border-t max-[768px]:border-t-[color-mix(in_srgb,currentcolor_18%,transparent_82%)] max-[768px]:open:pb-3<?php echo glf_hide($group['hide'] ?? []); ?>">
            <summary class="flex mb-[.35rem] items-center gap-[.55rem] font-tight font-semibold text-black-soft list-none cursor-default after:box-content max-[768px]:mb-0 max-[768px]:min-h-[3.4rem] max-[768px]:text-body max-[768px]:cursor-pointer min-[768px]:pointer-events-none max-[768px]:after:ml-auto max-[768px]:after:size-2 max-[768px]:after:border-r-2 max-[768px]:after:border-b-2 max-[768px]:after:transform-[rotate(45deg)] max-[768px]:after:transition-transform max-[768px]:group-open:after:transform-[rotate(-135deg)]"><?php if ($group['icon']) echo glf_icon($group['icon'], 'size-[1.15rem] opacity-85'); ?><?php echo glf_text($group['label']); ?></summary>
            <?php foreach ($group['links'] as $item) : ?>
            <a href="<?php echo esc_url(glf_url($item['url'])); ?>" class="footer-link<?php echo glf_hide($item['hide'] ?? []); ?>"><?php echo glf_text($item['label']); ?></a>
            <?php endforeach; ?>
          </details>
          <?php endforeach; ?>
        </div>
        <?php endif; ?>
      </div>
      <?php if ($footer['copyright']) : ?>
      <div data-part="foot-line" class="flex flex-wrap justify-between gap-y-2 gap-x-4 pt-6 text-white max-[768px]:gap-y-[.4rem] max-[480px]:items-center max-[480px]:justify-center max-[480px]:text-center">
        <div><?php echo glf_text($footer['copyright']); ?></div>
      </div>
      <?php endif; ?>
    </div>
  </div>
</footer>
