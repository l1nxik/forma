#!/usr/bin/env python3
"""Collect dependency notices in the resources shipped with the application."""

import io
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent.parent
BACKEND = ROOT / "src-tauri/resources/backend"
DEST = BACKEND / "notices"
PREFIXES = ("license", "licence", "notice", "copyright", "copying", "unlicense")


def is_notice(name):
    return name.lower().startswith(PREFIXES)


def copy_notices(directory, destination):
    for file in sorted(directory.iterdir()):
        if file.is_file() and is_notice(file.name):
            destination.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(file, destination / file.name)


def frontend_notices(index):
    lock = json.loads((ROOT / "package-lock.json").read_text(encoding="utf-8"))
    for path, package in sorted(lock["packages"].items()):
        if not path or (package.get("dev") and path != "node_modules/tailwindcss"):
            continue
        directory = ROOT / path
        if not (directory / "package.json").is_file():
            continue
        info = json.loads((directory / "package.json").read_text(encoding="utf-8"))
        name, version = info["name"], info["version"]
        copy_notices(directory, DEST / "npm" / f"{name.removeprefix('@').replace('/', '__')}-{version}")
        index.append(f"{name} {version} | {info.get('license', '')} | https://www.npmjs.com/package/{name}/v/{version}")


def rust_notices(index):
    target = "x86_64-pc-windows-msvc" if os.name == "nt" else "aarch64-apple-darwin"
    result = subprocess.check_output([
        "cargo", "metadata", "--locked", "--format-version", "1", "--filter-platform",
        target, "--manifest-path", str(ROOT / "src-tauri/Cargo.toml"),
    ], cwd=ROOT)
    for package in sorted(json.loads(result)["packages"], key=lambda item: item["id"]):
        if not package["source"]:
            continue
        name, version = package["name"], package["version"]
        source = f"https://static.crates.io/crates/{name}/{name}-{version}.crate"
        directory = Path(package["manifest_path"]).parent
        output = DEST / "rust" / f"{name}-{version}"
        copy_notices(directory, output)
        if package["license_file"]:
            license_file = directory / package["license_file"]
            output.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(license_file, output / license_file.name)
        index.append(f"{name} {version} | {package['license'] or 'See upstream license'} | {source}")


def java_notices(index):
    with ZipFile(BACKEND / "forma-backend.jar") as jar:
        for name in sorted(jar.namelist()):
            if not name.startswith("BOOT-INF/lib/") or not name.endswith(".jar"):
                continue
            dependency = Path(name).stem
            index.append(dependency)
            with ZipFile(io.BytesIO(jar.read(name))) as upstream:
                for i, entry in enumerate(upstream.namelist()):
                    filename = Path(entry).name
                    if entry.endswith("/") or not is_notice(filename):
                        continue
                    output = DEST / "java" / dependency
                    output.mkdir(parents=True, exist_ok=True)
                    (output / f"{i}-{filename}").write_bytes(upstream.read(entry))


def main():
    if DEST.exists():
        shutil.rmtree(DEST)
    DEST.mkdir(parents=True)
    shutil.copyfile(ROOT / "LICENSE", DEST / "Forma-MIT.txt")
    shutil.copyfile(ROOT / "THIRD_PARTY_NOTICES.md", DEST / "THIRD_PARTY_NOTICES.md")
    shutil.copytree(ROOT / "licenses", DEST / "licenses")
    index = ["Frontend dependencies"]
    frontend_notices(index)
    index.extend(("", "Rust dependencies and corresponding crate source URLs"))
    rust_notices(index)
    index.extend(("", "Java dependencies (upstream notices also remain inside their JARs)"))
    java_notices(index)
    (DEST / "versions-and-sources.txt").write_text("\n".join(index) + "\n", encoding="utf-8")

    # Only generated runtime files and explicit app resources are distributable.
    for file in BACKEND.rglob("*"):
        name = file.name.lower()
        if file.is_file() and (".sqlite" in name or name.endswith((".db", ".db-wal", ".db-shm", ".log"))):
            sys.exit(f"Unexpected data file in application resources: {file.relative_to(BACKEND)}")
    print("Collected license notices and verified backend resources contain no databases or logs.")


if __name__ == "__main__":
    main()
