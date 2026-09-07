<?php
/* One mail, one template: the password-reset link. Nothing else is ever sent,
   which is why there is no queue, no HTML part and no unsubscribe footer.

   The body is bilingual in one message rather than picking a language. The
   server does not know the recipient's language -- the account carries no such
   field, and adding one to send a mail would be collecting a preference in
   order to have collected it. Both paragraphs fit in a screenful. */

declare(strict_types=1);

function send_reset_mail(array $config, string $to, string $username, string $link, int $minutes): bool
{
    $subject = 'Passwort zuruecksetzen / Reset your password';

    $body = <<<TXT
Hallo {$username},

fuer dein Konto im Marvel Champions Kampagnen-Logbuch wurde ein neues Passwort
angefordert. Dieser Link setzt es zurueck:

{$link}

Der Link gilt {$minutes} Minuten und laesst sich nur einmal verwenden. Wenn du
das nicht warst, ist nichts passiert -- ignoriere diese Mail einfach, dein
bisheriges Passwort bleibt gueltig.

--

Hello {$username},

somebody asked to reset the password of your Marvel Champions campaign log
account. This link sets a new one:

{$link}

It is valid for {$minutes} minutes and works once. If this was not you, nothing
has happened -- ignore this mail and your current password stays valid.
TXT;

    /* Everything the mail says is either fixed text or the two values above, so
       there is nothing to escape in the BODY. The headers are a different
       matter, and that is what the guard below is about. */
    if (is_callable($config['mailer'] ?? null)) {
        return (bool) ($config['mailer'])($to, $subject, $body);
    }

    $from = (string) $config['mail_from'];
    $name = (string) $config['mail_name'];
    /* A newline in either of these would let whoever wrote config.php inject a
       header -- not an attack from outside, but a typo that turns into a broken
       or spoofable mail, and the failure is invisible from the app. Refuse
       instead. */
    if (preg_match('/[\r\n]/', $from . $name)) {
        return false;
    }

    $headers = [
        'From: ' . mb_encode_mimeheader($name, 'UTF-8') . ' <' . $from . '>',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
        /* No reply address on purpose: nobody reads a mailbox behind this, and
           a From that invites an answer nobody gets is worse than none. */
        'Auto-Submitted: auto-generated',
        'X-Mailer: mcclog',
    ];

    /* The fifth parameter sets the envelope sender. Without it most shared hosts
       send as www-data@<hostname>, which SPF then rejects -- and the mail is
       dropped without an error anywhere the app can see it. */
    return @mail(
        $to,
        mb_encode_mimeheader($subject, 'UTF-8'),
        $body,
        implode("\r\n", $headers),
        '-f' . $from
    );
}
