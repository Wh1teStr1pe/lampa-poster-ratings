# Trust GitHub identities, never a branch name alone. Fail closed on ranges and prereleases.
def version:
  if type == "string" and test("^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)$")
    then split(".") | map(tonumber) else null end;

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
  $a != null and $b != null and $a[:2] == $b[:2] and $a[2] < $b[2]
else false end)
