<?php
/** The logo. In the header it turns white over dark photos; the footer has a white card, so there it stays dark. */
defined('ABSPATH') || exit;
$brand = glf_get('brand');
$foot = !empty($args['foot']);
$picture = $brand['type'] === 'image' && $brand['image'];
$light = $picture && $brand['dark'] && !$foot;
$size = fn($key) => $brand[$key . '_w'] ? sprintf(' width="%d" height="%d"', $brand[$key . '_w'], $brand[$key . '_h']) : '';
?>
<a href="<?php echo esc_url(home_url('/')); ?>" data-part="<?php echo $foot ? 'foot-logo' : 'logo'; ?>" aria-label="<?php echo esc_attr($brand['alt']); ?> home" class="inline-flex shrink-0 items-center gap-[.55rem] whitespace-nowrap text-midnight<?php if (!$foot) echo ' transition-colors duration-300 in-clear:text-white'; ?>">
<?php if ($picture) : ?>
  <img src="<?php echo esc_url(glf_url($brand['image'])); ?>"<?php echo $size('image'); ?> alt="" class="h-9 w-auto<?php if ($light) echo ' in-clear:hidden'; ?>">
  <?php if ($light) : ?><img src="<?php echo esc_url(glf_url($brand['dark'])); ?>"<?php echo $size('dark'); ?> alt="" class="hidden h-9 w-auto in-clear:block"><?php endif; ?>
<?php else : ?>
  <span class="inline-flex shrink-0 in-clear:[filter:brightness(0)_invert(1)]">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <rect x="3" y="5" width="17" height="7" rx="1.5" fill="var(--color-cobalt)"/>
      <rect x="12" y="14" width="17" height="7" rx="1.5" fill="none" stroke="var(--color-cobalt)" stroke-width="2"/>
      <rect x="3" y="23" width="17" height="4" rx="1.5" fill="currentColor"/>
    </svg>
  </span>
  <span class="text-[1.05rem] font-semibold leading-none tracking-[-.01em]" data-logo-text><?php echo glf_text($brand['first']); ?><?php if ($brand['second']) : ?> <em class="font-serif italic"><?php echo glf_text($brand['second']); ?></em><?php endif; ?></span>
<?php endif; ?>
</a>
