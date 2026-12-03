<?php

declare(strict_types=1);

chdir(dirname(__DIR__));

$environment = [
    'APP_ENV' => 'testing',
    'DB_CONNECTION' => 'sqlite',
    'DB_DATABASE' => ':memory:',
    'DB_URL' => '',
    'CACHE_STORE' => 'array',
    'SESSION_DRIVER' => 'array',
    'MAIL_MAILER' => 'array',
    'QUEUE_CONNECTION' => 'sync',
];

foreach ($environment as $key => $value) {
    if (!putenv("$key=$value")) {
        throw new RuntimeException(
            "Unable to configure testing environment: $key"
        );
    }

    $_ENV[$key] = $value;
    $_SERVER[$key] = $value;
}

require 'vendor/autoload.php';

$app = require 'bootstrap/app.php';

if ($app->configurationIsCached()) {
    throw new RuntimeException(
        'Configuration cache exists. Testing stopped.'
    );
}

$app->make(
    \Illuminate\Contracts\Console\Kernel::class
)->bootstrap();

$connection = $app['db']->connection();

if (
    !$app->environment('testing') ||
    config('database.default') !== 'sqlite' ||
    $connection->getDriverName() !== 'sqlite' ||
    $connection->getDatabaseName() !== ':memory:'
) {
    throw new RuntimeException(
        'Unsafe database configuration. Testing stopped.'
    );
}

echo "Environment: testing\n";
echo "Database connection: sqlite\n";
echo "Database storage: :memory:\n";
echo "Database isolation check: PASSED\n\n";

$process = proc_open(
    [PHP_BINARY, 'vendor/bin/phpunit'],
    [
        0 => STDIN,
        1 => STDOUT,
        2 => STDERR,
    ],
    $pipes,
    getcwd(),
    null,
    ['bypass_shell' => true]
);

if (!is_resource($process)) {
    throw new RuntimeException('Unable to start PHPUnit.');
}

$exitCode = proc_close($process);

echo "\nBackend test exit code: $exitCode\n";

exit($exitCode);
