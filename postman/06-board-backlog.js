'use strict';
const { lines, request, folder, asUserA, asUserC, status, messageIsString, bodyVar } = require('./helpers');

const boardBacklogFolder = folder('06 - Board & Backlog', [
  request('Get Board - Active Sprint', 'GET', '{{baseUrl}}/projects/{{projectId}}/board', {
    auth: asUserA,
    tests: lines(
      status(200),
      bodyVar,
      "pm.test('Sprint is ACTIVE and matches sprint1', function () {",
      "  pm.expect(body.sprint.id).to.eql(pm.environment.get('sprint1Id'));",
      "  pm.expect(body.sprint.status).to.eql('ACTIVE');",
      '});',
      "pm.test('Tasks include task2 (assigned to the sprint), ordered by rank', function () {",
      "  pm.expect(body.tasks.some((t) => t.id === pm.environment.get('task2Id'))).to.be.true;",
      "  const ranks = body.tasks.map((t) => Number(t.rank));",
      '  const sorted = [...ranks].sort((a, b) => a - b);',
      '  pm.expect(ranks).to.eql(sorted);',
      '});'
    ),
  }),
  request('Get Backlog View', 'GET', '{{baseUrl}}/projects/{{projectId}}/backlog', {
    auth: asUserA,
    tests: lines(
      status(200),
      bodyVar,
      "pm.test('Sprint 2 (PLANNED) is listed with its embedded tasks', function () {",
      "  const s2 = body.sprints.find((s) => s.id === pm.environment.get('sprint2Id'));",
      "  pm.expect(s2).to.not.be.undefined;",
      "  pm.expect(s2.tasks).to.be.an('array');",
      '});',
      "pm.test('Unassigned tasks (task1, task3) are in the flat backlog list', function () {",
      "  const ids = body.backlog.map((t) => t.id);",
      "  pm.expect(ids).to.include(pm.environment.get('task1Id'));",
      "  pm.expect(ids).to.include(pm.environment.get('task3Id'));",
      "  pm.expect(ids).to.not.include(pm.environment.get('task2Id'));",
      '});'
    ),
  }),
  request('Get Task Hierarchy (EPIC > FEATURE > STORY > TASK/BUG)', 'GET', '{{baseUrl}}/projects/{{projectId}}/hierarchy', {
    auth: asUserA,
    description: 'Lee el árbol armado en 04 - Tasks: epic > feature > task4 > task5/task6.',
    tests: lines(
      status(200),
      bodyVar,
      "pm.test('Nests the 4 levels', function () {",
      "  const epic = body.roots.find((t) => t.id === pm.environment.get('epicId'));",
      '  pm.expect(epic).to.not.be.undefined;',
      "  pm.expect(epic.children.map((t) => t.id)).to.eql([pm.environment.get('featureId')]);",
      '  const feature = epic.children[0];',
      "  pm.expect(feature.children.map((t) => t.id)).to.eql([pm.environment.get('task4Id')]);",
      "  pm.expect(feature.children[0].children.map((t) => t.id)).to.have.members([pm.environment.get('task5Id'), pm.environment.get('task6Id')]);",
      '});',
      "pm.test('Tasks without a parent are roots whatever their type; children are not', function () {",
      '  const ids = body.roots.map((t) => t.id);',
      "  pm.expect(ids).to.include(pm.environment.get('task1Id'));",
      "  pm.expect(ids).to.not.include(pm.environment.get('task4Id'));",
      '});'
    ),
  }),
  request('Get Task Hierarchy - Not a Project Member (negative)', 'GET', '{{baseUrl}}/projects/{{projectId}}/hierarchy', {
    auth: asUserC,
    tests: lines(status(404), messageIsString()),
  }),
], { description: 'Vistas agregadas de Board (sprint activo + tareas), Backlog (sprints PLANNED + backlog) y Hierarchy (árbol completo por parent_id).' });

module.exports = boardBacklogFolder;
