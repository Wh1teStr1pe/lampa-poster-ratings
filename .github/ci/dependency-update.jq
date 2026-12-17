# Trust GitHub identities, never a branch name alone. Fail closed on ranges and prereleases.
def version:
  if type == "string" and test("^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\z")
    then split(".") | map(tonumber) | if all(. <= 9007199254740991) then . else null end
  else null end;

def permitted($name; $a; $b):
  $a != null and $b != null and $a[0] > 0 and $a[0] == $b[0] and
  $name != "typescript" and $name != "@types/node" and
  (($a[1] == $b[1] and $a[2] < $b[2]) or
   ($a[1] < $b[1] and (["knip", "oxlint", "fake-indexeddb", "fast-check", "happy-dom"] | index($name) != null)));

(.base.devDependencies | keys) as $keys |
. as $input |
[$keys[] | select($input.base.devDependencies[.] != $input.head.devDependencies[.])] as $changed |
.pr.user.id == 49699333 and .pr.user.login == "dependabot[bot]" and
.pr.state == "open" and .pr.draft == false and .pr.base.ref == "main" and
.pr.head.repo.full_name == "Wh1teStr1pe/lampa-poster-ratings" and
(.pr.head.ref | startswith("dependabot/bun/")) and
(.files | sort) == ["bun.lock", "package.json"] and
(.base | del(.devDependencies)) == (.head | del(.devDependencies)) and
(.head.devDependencies | keys) == $keys and ($changed | length) == 1 and
(if ($changed | length) == 1 then
  (.base.devDependencies[$changed[0]] | version) as $a |
  (.head.devDependencies[$changed[0]] | version) as $b |
  permitted($changed[0]; $a; $b)
else false end)
