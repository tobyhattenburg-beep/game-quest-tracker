// Pure quest-graph logic for Game Quest Tracker. Browser (window.QuestModel) and Node (module.exports).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QuestModel = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // quests: [{id, title, prereqs: [ids], note}] ; completed: [ids]
  // status per quest: done | available | locked
  function statuses(quests, completed) {
    var done = {};
    (completed || []).forEach(function (id) { done[id] = true; });
    var out = {};
    (quests || []).forEach(function (q) {
      if (done[q.id]) { out[q.id] = 'done'; return; }
      var ok = (q.prereqs || []).every(function (p) { return done[p]; });
      out[q.id] = ok ? 'available' : 'locked';
    });
    return out;
  }

  function progress(quests, completed) {
    var total = (quests || []).length;
    if (!total) return 0;
    var done = 0;
    var ids = {};
    (quests || []).forEach(function (q) { ids[q.id] = true; });
    (completed || []).forEach(function (id) { if (ids[id]) done++; });
    return Math.round((done / total) * 100);
  }

  function toggle(completed, id) {
    var i = (completed || []).indexOf(id);
    if (i > -1) return completed.slice(0, i).concat(completed.slice(i + 1));
    return (completed || []).concat([id]);
  }

  // Completing a quest whose prereqs aren't done is allowed (player may know better),
  // but un-completing one that others depend on cascades: dependents stay completed (history, not lock).
  function validate(quests) {
    var errs = [];
    var seen = {};
    (quests || []).forEach(function (q) {
      if (!q.id || !String(q.id).trim()) errs.push('missing-id');
      else if (seen[q.id]) errs.push('duplicate:' + q.id);
      seen[q.id] = true;
      if (!q.title || !String(q.title).trim()) errs.push('missing-title:' + (q.id || '?'));
    });
    (quests || []).forEach(function (q) {
      (q.prereqs || []).forEach(function (p) {
        if (!seen[p]) errs.push('unknown-prereq:' + p);
        if (p === q.id) errs.push('self-prereq:' + q.id);
      });
    });
    return errs;
  }

  function exportJson(name, quests, completed) {
    return JSON.stringify({ v: 1, name: name, quests: quests, completed: completed }, null, 2);
  }

  function importJson(json) {
    try {
      var o = JSON.parse(json);
      if (!o || o.v !== 1 || !Array.isArray(o.quests)) return null;
      if (validate(o.quests).length) return null;
      return { name: o.name || 'Imported list', quests: o.quests, completed: Array.isArray(o.completed) ? o.completed : [] };
    } catch (e) { return null; }
  }

  return { statuses: statuses, progress: progress, toggle: toggle, validate: validate, exportJson: exportJson, importJson: importJson };
}));
