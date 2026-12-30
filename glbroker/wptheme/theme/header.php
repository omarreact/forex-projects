<?php defined('ABSPATH') || exit; $calm = !glb_get('speed.motion'); ?>
<!DOCTYPE html>
<html <?php language_attributes(); ?><?php if ($calm) echo ' data-calm'; ?><?php if (glb_get('protect.rightclick')) echo ' data-guard'; ?>>
<head>
  <meta charset="<?php bloginfo('charset'); ?>">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <?php wp_head(); ?>
<?php if (!$calm) : // Things that move in start hidden. If the script does not come, they are shown after 2.5 seconds ?>
  <script>(function(d){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.classList.add("mo");setTimeout(function(){if(!window.__mo)d.classList.remove("mo")},2500)}catch(e){}})(document.documentElement)</script>
<?php endif; ?>
</head>
<body <?php body_class('tpl-page'); ?>>
<?php wp_body_open(); ?>
<div class="page-wrapper">
<?php get_template_part('parts/header'); ?>
<div class="mm-scrim"></div>

<main class="page-content">
