<?php
/** The home page. */
if (is_home()) { // Settings > Reading shows the latest articles instead of a page
    require __DIR__ . '/index.php';
    return;
}
require __DIR__ . '/page.php';
