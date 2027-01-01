<?php
/** Closing band under articles and lists of articles. Site Panel > Closing band. Pages have their own, in the page itself. */
defined('ABSPATH') || exit;
$band = glf_get('band');
$card = $band['card'];
$small = 'max-sm:grow max-sm:basis-36 max-sm:gap-2 max-sm:px-3 max-sm:text-base';
?>
<section data-part="band" aria-label="<?php echo glf_word('Get started', true); ?>" data-cta class="relative bg-cobalt">
  <div class="wrap grid w-full <?php if (!empty($card['show'])) echo 'grid-cols-[minmax(0,1.35fr)_minmax(0,.65fr)] '; ?>max-md:grid-cols-1">
    <div class="flex flex-col justify-center bg-cobalt py-band pr-[clamp(1.25rem,4vw,4rem)] pl-edge text-haze max-md:px-5 max-md:py-13">
      <h2 class="max-w-160 text-h2 text-left text-white"><?php echo glf_text($band['title']); ?></h2>
      <?php if ($band['buttons']) : ?>
      <div class="flex mt-8 flex-wrap gap-3 max-sm:gap-[.6rem]">
        <?php foreach ($band['buttons'] as $button) : ?>
        <a href="<?php echo esc_url(glf_url($button['url'])); ?>" class="btn gap-[.65rem] px-[1.4rem] <?php echo ($button['style'] === 'white' ? 'bg-white text-cobalt hover:bg-ice-hover ' : 'bg-white/8 inset-ring inset-ring-white/45 hover:bg-white/18 ') . $small; ?>"><?php if ($button['icon']) echo glf_icon($button['icon']); ?><?php echo glf_text($button['label']); ?></a>
        <?php endforeach; ?>
      </div>
      <?php endif; ?>
    </div>
    <?php if (!empty($card['show'])) : ?>
    <a href="<?php echo esc_url(glf_url($card['url'])); ?>" class="group relative flex min-h-80 items-end gap-5 overflow-hidden p-8 text-white isolate after:absolute after:inset-0 after:bg-[linear-gradient(#080D2C59,#080D2CEB)] after:-z-1 max-md:min-h-64 max-md:px-5 max-md:py-6">
      <?php if ($card['image']) : ?><img src="<?php echo esc_url(glf_url($card['image'])); ?>" alt="" loading="lazy" class="photo absolute inset-0 rounded-none -z-2 transition-transform duration-800 ease-glide group-hover:transform-[scale(1.05)]"><?php endif; ?>
      <span class="min-w-0 flex-1"><small class="block text-base text-haze"><?php echo glf_text($card['small']); ?></small><b class="block my-[.2rem] text-3xl font-semibold leading-[1.2] tracking-[-.015em]"><?php echo glf_text($card['title']); ?></b><em class="text-haze"><?php echo glf_text($card['text']); ?></em></span>
      <i aria-hidden="true" class="grid size-12 shrink-0 basis-12 place-items-center rounded-sm bg-amber text-midnight transition-transform group-hover:transform-[translateX(5px)]"><?php echo glf_icon('arrow'); ?></i>
    </a>
    <?php endif; ?>
  </div>
</section>
