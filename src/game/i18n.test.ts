import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_TRANSLATIONS, translateUiTextToEnglish } from './i18n';

test('translateUiTextToEnglish translates mixed Spanish/English server alerts without skipping', () => {
  const freeBaseMsg =
    '¡Base Gratis Orion-1 (Zona 1) asignada! Empiezas con 2 naves al azar, 2 defensas y +300 Block. La venta de Block en el Exchange se habilitará para siempre cuando realices tu primera compra de Block.';
  const enFreeBase = translateUiTextToEnglish(freeBaseMsg);
  assert.ok(!enFreeBase.includes('¡'), 'should strip inverted exclamation');
  assert.ok(!/Base Gratis|Zona 1|asignada|Empiezas|naves al azar|habilitará/i.test(enFreeBase), `Unexpected Spanish leftover: ${enFreeBase}`);
  assert.ok(enFreeBase.includes('Free Base') && enFreeBase.includes('Zone 1') && enFreeBase.includes('+300 Block'));

  const minDiviErr = 'El mínimo de Block para intercambiar por DIVI es de 500 Block.';
  const enMinDivi = translateUiTextToEnglish(minDiviErr);
  assert.ok(!/mínimo|para intercambiar/i.test(enMinDivi), `Unexpected Spanish leftover: ${enMinDivi}`);
  assert.ok(enMinDivi.includes('DIVI') && enMinDivi.includes('500 Block'));

  const lowBalanceErr = 'Saldo insuficiente de Block (tienes 150 Block).';
  const enLowBalance = translateUiTextToEnglish(lowBalanceErr);
  assert.ok(!/Saldo insuficiente|tienes/i.test(enLowBalance), `Unexpected Spanish leftover: ${enLowBalance}`);
  assert.ok(enLowBalance.includes('150 Block'));

  const blessNeedErr = 'Necesitas 250 Cristal para realizar este intercambio con Bless.';
  const enBlessNeed = translateUiTextToEnglish(blessNeedErr);
  assert.ok(!/Necesitas|Cristal|realizar|intercambio/i.test(enBlessNeed), `Unexpected Spanish leftover: ${enBlessNeed}`);
  assert.ok(enBlessNeed.includes('250 Crystal') && enBlessNeed.includes('Bless'));

  assert.equal(translateUiTextToEnglish('4h GRATIS'), '4h FREE');
  assert.equal(translateUiTextToEnglish('Base Gratis'), 'Free Base');
  assert.equal(
    translateUiTextToEnglish('La Wallet DIVI Mainnet está desactivada actualmente por el administrador.'),
    'The DIVI Mainnet Wallet is currently disabled by the administrator.'
  );
});

test('translateUiTextToEnglish never truncates long warnings or descriptions over 500 characters', () => {
  const longSpanish =
    'Advertencia importante de tu Base Estelar: ' +
    'Tu Base Estelar está protegida por la Cúpula Protectora del Modo Ausente durante 4 horas gratis al día. '.repeat(8) +
    'Final del mensaje verificado.';
  assert.ok(longSpanish.length > 750);
  const translated = translateUiTextToEnglish(longSpanish);
  assert.ok(translated.length > 600, `Translated text was truncated (len=${translated.length})`);
  assert.ok(!/Base Estelar|Cúpula Protectora|Modo Ausente|Advertencia/i.test(translated), `Spanish remained: ${translated}`);
  assert.ok(translated.includes('verified'), `Tail of long text missing: ${translated.slice(-80)}`);
});

test('translateUiTextToEnglish preserves pure English UI strings and protected tokens untouched', () => {
  const pureEnglishSamples = [
    'Enter Bless Galaxy (Live)',
    'Free Base · 1x Only',
    'DIVI Mainnet',
    'Connect MetaMask / Wallet',
    'Away Mode (Protective Dome · 4h/Day Free)',
    'Non-Custodial Exclusive Wallet · Commander Nova',
    'IronDivi #123456',
    'Return to Main Menu',
  ];
  for (const sample of pureEnglishSamples) {
    assert.equal(translateUiTextToEnglish(sample), sample);
  }

  const withMentionAndHash =
    'Mensaje enviado a @ComandanteZeta con hash 0x1234567890abcdef1234 para verificar la transacción.';
  const enMentionAndHash = translateUiTextToEnglish(withMentionAndHash);
  assert.ok(enMentionAndHash.includes('@ComandanteZeta'));
  assert.ok(enMentionAndHash.includes('0x1234567890abcdef1234'));
  assert.ok(!/enviado|verificar|transacción/i.test(enMentionAndHash));
});

test('Spanish translations in GAME_TRANSLATIONS.es remain intact', () => {
  assert.equal(GAME_TRANSLATIONS.es.galacticCommand, 'Comando Galáctico');
  assert.equal(GAME_TRANSLATIONS.es.menuBaseDefenses, '[1] Base Estelar & Defensas');
  assert.equal(GAME_TRANSLATIONS.es.enterGameBtn, 'Entrar a Bless Galaxy (En Vivo)');
});
