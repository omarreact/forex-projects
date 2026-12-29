<?php
/** A page: its sections, as made in the editor. */
get_header();
while (have_posts()) {
    the_post();
    fbt_content();
}
get_footer();
