# Changelog add-on

Optional release-note fragments: a checker, its tests and an advisory
workflow. Nothing here runs until you install it. From the repository root:

```sh
node addons/changelog/install.mjs
```

The installer copies [files/](files/) into the repository, gives the workflow
the action pins of `ci.yml`, and refuses to overwrite a file. Then follow
"Turn it on" in [the fragment guide](files/changelog.d/README.md), which is
installed as `changelog.d/README.md`.

A project that does not want the add-on can delete `addons/` and
`test/addons.test.mjs`.
