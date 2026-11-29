# Third-party notices

The [MIT License](LICENSE) applies to Forma's own source code. It does not replace licenses of dependencies or of the bundled Java runtime.

## Theme palettes

The VS Code palettes are derived from Microsoft Visual Studio Code at commit `d03edc4b18d687c45af067195bad9544b5b07475`. The MIT copyright and permission notice is retained in [licenses/VSCode-MIT.txt](licenses/VSCode-MIT.txt). This does not imply endorsement by Microsoft.

## Dependency sources

Exact resolved versions are recorded in `package-lock.json`, `src-tauri/Cargo.lock`, and `backend/gradle.lockfile`. Principal upstream projects include:

| Component                      | Upstream                                       |
| ------------------------------ | ---------------------------------------------- |
| React                          | https://github.com/facebook/react              |
| Tauri                          | https://github.com/tauri-apps/tauri            |
| Motion                         | https://github.com/motiondivision/motion       |
| Lucide                         | https://github.com/lucide-icons/lucide         |
| Spring Boot / Spring Framework | https://github.com/spring-projects             |
| Xerial SQLite JDBC             | https://github.com/xerial/sqlite-jdbc          |
| Eclipse Temurin / OpenJDK      | https://adoptium.net/ and https://openjdk.org/ |

Installed packages include the Forma license, upstream license files and a versioned dependency index under `backend/notices/`. Java dependency JARs retain their own notices.

HikariCP 6.3.3, Hibernate Validator 8.0.3.Final, Jakarta Validation API 3.0.2, JBoss Logging 3.6.1.Final and SnakeYAML 2.4 are licensed under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0). A copy of the license is included in the bundled notices.

Logback 1.5.20 is distributed here under the [Eclipse Public License 1.0](https://www.eclipse.org/legal/epl-v10.html). Its [corresponding source](https://github.com/qos-ch/logback/tree/v_1.5.20) and [upstream notices](licenses/logback-LICENSE.txt) are available separately.

## Bundled Java

Packaging builds a reduced runtime from the selected local JDK using `jlink`. CI selects Eclipse Temurin 25.0.5.1+2. Temurin/OpenJDK is distributed under GPLv2 with the Classpath Exception and includes additional third-party notices. The application keeps the generated `runtime/legal/` directory. The corresponding OpenJDK source is available next to the installers on the release page.

The [release checklist](docs/releasing.md) covers verification of the packaged license notices and corresponding source.
