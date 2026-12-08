import { changeRules } from '../change_rules';
import { report } from '../report';
import { stagedChangeSet } from '../repository_files';

const rule = changeRules['accepted-adrs'];
report(rule.name, rule.problems(stagedChangeSet()));
