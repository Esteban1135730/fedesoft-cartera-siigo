<?php

require_once __DIR__ . '/src/Sync/SyncRunner.php';

use Sync\SyncRunner;

$sync = new SyncRunner();
$sync->run();
