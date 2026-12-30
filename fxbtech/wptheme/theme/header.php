<?php defined('ABSPATH') || exit; ?>
<!DOCTYPE html>
<html <?php language_attributes(); ?><?php if (!fxb_get('speed.motion')) echo ' data-calm'; if (!fxb_get('speed.drawings')) echo ' data-still'; ?><?php if (fxb_get('protect.rightclick')) echo ' data-guard'; ?>>
<head>
  <meta charset="<?php bloginfo('charset'); ?>">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<?php get_template_part('parts/header'); ?>

<main>
