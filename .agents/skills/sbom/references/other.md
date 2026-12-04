# Other project types (cdxgen fallback)

**Status: best effort, not tested.** Use [cdxgen](https://github.com/cdxgen/cdxgen). Check `--help` for the pinned version first. Ask before downloading it.

```sh
npx -y @cyclonedx/cdxgen@12.9.3 -t <type> --spec-version 1.6 --required-only -o sbom/sbom-prd.json .
npx -y @cyclonedx/cdxgen@12.9.3 -t <type> --spec-version 1.6 -o sbom/sbom-dev.json .
```

`--required-only` does not separate dev from production equally well in every ecosystem. Compare the two files against the manifest. If a known dev or test dependency is in prd, or a runtime dependency is missing, say so. If the separation cannot be checked, report prd as unverified.

cdxgen may run the project's build tools (for example `pip install`). Tell the user before running it.

## Common types

| Ecosystem | `-t` | Files | Needs | Official CycloneDX tool |
|---|---|---|---|---|
| Python | `python` | `pyproject.toml`, `requirements.txt`, `poetry.lock`, `uv.lock`, `Pipfile.lock` | Python with a virtual environment, or a lock file | yes |
| .NET | `dotnet` | `*.sln`, `*.csproj`, `packages.lock.json` | .NET SDK, `dotnet restore` | yes |
| Go | `go` | `go.mod` | Go toolchain | yes |
| PHP | `php` | `composer.lock` | lock file | yes (Composer plugin) |
| Rust | `rust` | `Cargo.toml`, `Cargo.lock` | lock file or Cargo | |
| C/C++ | `c` | `conan.lock`, `vcpkg.json`, `CMakeLists.txt` | results vary | yes (Conan) |
| Ruby | `ruby` | `Gemfile.lock` | lock file | |
| Swift, CocoaPods | `swift`, `cocoa` | `Package.resolved`, `Podfile.lock` | lock file | |
| Dart, Flutter | `dart` | `pubspec.lock` | lock file | |
| Scala | `sbt` | `build.sbt` | sbt | |
| pnpm, yarn, bun | `js` | `pnpm-lock.yaml`, `yarn.lock`, `bun.lock` | lock file | yarn only |

Where an official tool exists and the user already has it, prefer it. Follow its documentation and pass spec version 1.6.

## Also supported by cdxgen

Clojure, Elixir, Erlang, Haskell, OCaml, Elm, Crystal, Nim, Lua, Perl, R, Julia, Zig, Gleam, Nix, Android packages, container images, operating system packages, Dockerfiles, Kubernetes, Helm, Terraform, GitHub Actions and binaries. See the [project types list](https://github.com/cdxgen/cdxgen/blob/master/docs/PROJECT_TYPES.md) for the `-t` values.
