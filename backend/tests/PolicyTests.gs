/** Pruebas puras: corren en Node y en el editor de Apps Script. */
function ceinzPolicyTests() {
  setupAssertOwner_();
  function rule(effect, scope, scopeId, teamId) {
    return { effect: effect, permission: 'docs.read', scope: scope, scopeId: scopeId || '', teamId: teamId || '' };
  }
  function t(name, expected, rules, res) {
    if (authzDecide_(rules, 'u', 'docs.read', res) !== expected) throw new Error('FALLO ' + name);
    console.log('OK ' + name);
  }
  var a = { type: 'doc', id: '1', teamId: 'A', ownerId: 'u' }, b = { type: 'doc', id: '2', teamId: 'B', ownerId: 'z' };
  t('denegado por defecto', false, [], a);
  t('global', true, [rule('allow', 'any')], b);
  t('deny gana', false, [rule('allow', 'any'), rule('deny', 'resource', 'doc:1')], a);
  t('equipo propio', true, [rule('allow', 'team', 'A')], a);
  t('otro equipo', false, [rule('allow', 'team', 'A')], b);
  t('any de rol limitado al equipo', false, [rule('allow', 'any', '', 'A')], b);
  t('propietario', true, [rule('allow', 'own')], a);
  t('no propietario', false, [rule('allow', 'own')], b);
  t('recurso concreto', true, [rule('allow', 'resource', 'doc:2')], b);
  t('sin recurso, equipo no basta', false, [rule('allow', 'team', 'A')], null);
  t('listado entra', true, [rule('allow', 'team', 'A')], { listing: true });
  t('listado con deny global', false, [rule('allow', 'any'), rule('deny', 'any')], { listing: true });
  t('alcance desconocido', false, [rule('allow', 'todo')], a);
}
