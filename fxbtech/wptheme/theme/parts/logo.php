<?php
/** The logo. The whole site is dark, so the light version is used everywhere. */
defined('ABSPATH') || exit;
$brand = fxb_get('brand');
$foot = !empty($args['foot']);
$key = $foot && $brand['dark'] ? 'dark' : 'image';
?>
<a href="<?php echo esc_url(home_url('/')); ?>" data-part="<?php echo $foot ? 'foot-logo' : 'logo'; ?>" aria-label="<?php echo esc_attr($brand['alt']); ?> home" class="<?php echo $foot ? 'inline-flex shrink-0 items-center' : 'relative inline-flex shrink-0 items-center max-[768px]:pl-2.5'; ?>">
<?php if ($brand['type'] === 'image' && $brand[$key]) : ?>
  <img src="<?php echo esc_url(fxb_url($brand[$key])); ?>"<?php if ($brand[$key . '_w']) printf(' width="%d" height="%d"', $brand[$key . '_w'], $brand[$key . '_h']); ?> alt=""<?php if ($foot) echo ' loading="lazy"'; ?> class="<?php echo $foot ? 'h-10' : 'h-8.5 max-sm:h-7.5 max-[22rem]:h-6'; ?> w-auto">
<?php else : ?>
  <img src="<?php echo esc_url(fxb_url('/assets/brand/icon-192.webp')); ?>" width="36" height="36" alt="" data-symbol class="size-9 rounded-sm">
  <span class="ml-2.5 font-heading text-[1.15rem] font-medium leading-none whitespace-nowrap text-frost" data-logo-text><?php echo fxb_text($brand['first']); ?><?php if ($brand['second']) : ?><span class="text-cyan"><?php echo fxb_text($brand['second']); ?></span><?php endif; ?></span>
<?php endif; ?>
</a>
