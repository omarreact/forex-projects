<?php
/** The logo: the symbol with the name (dark on the light header, light in the footer), or a picture of your own. */
defined('ABSPATH') || exit;
$brand = glb_get('brand');
$foot = !empty($args['foot']);
$key = $foot && $brand['dark'] ? 'dark' : 'image';
$file = fn($name) => esc_url(glb_url("/assets/brand/$name.webp"));
?>
<a href="<?php echo esc_url(home_url('/')); ?>" data-part="<?php echo $foot ? 'foot-logo' : 'logo'; ?>" aria-label="<?php echo esc_attr($brand['alt']); ?> home" class="nav-logo w-inline-block bf-logo">
<?php if ($brand['type'] === 'image' && $brand[$key]) : ?>
  <img src="<?php echo esc_url(glb_url($brand[$key])); ?>"<?php if ($brand[$key . '_w']) printf(' width="%d" height="%d"', $brand[$key . '_w'], $brand[$key . '_h']); ?> alt="" class="bl-logo">
<?php else : ?><span class="bf-logo-mark is-art"><img src="<?php echo $file('logo-icon-128'); ?>" width="40" height="40" alt="" data-symbol></span><span class="bf-logo-word is-art" data-logo-text><img class="bf-wm-dark" src="<?php echo $file('logo-word'); ?>" width="836" height="96" alt=""><img class="bf-wm-light" src="<?php echo $file('logo-word-light'); ?>" width="836" height="96" alt=""></span>
<?php endif; ?></a>
