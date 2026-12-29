#!/usr/bin/env bash
# Installs the pinned versions of Hugo and Typst for Linux (x86-64) into the folder given as argument.
# Used by the deployment and by GitHub Codespaces. Change a version and its checksum together.
set -euo pipefail

HUGO_VERSION=0.172.4
HUGO_SHA256=e7a5c3373338eea0dad89f13a612ea2885cf60b25d72f33ce772f4a6f9a82a14
TYPST_VERSION=0.15.1
TYPST_SHA256=a6d077d0a95eed5a2eba715b2dae06be954f624ccbf85758a03f389ded33118c

target=$1
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
curl -fsSL --retry 3 -o "$tmp/hugo.tar.gz" "https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/hugo_extended_${HUGO_VERSION}_linux-amd64.tar.gz"
curl -fsSL --retry 3 -o "$tmp/typst.tar.xz" "https://github.com/typst/typst/releases/download/v${TYPST_VERSION}/typst-x86_64-unknown-linux-musl.tar.xz"
echo "${HUGO_SHA256}  $tmp/hugo.tar.gz" | sha256sum --check
echo "${TYPST_SHA256}  $tmp/typst.tar.xz" | sha256sum --check
mkdir -p "$target"
tar -xzf "$tmp/hugo.tar.gz" -C "$target" hugo
tar -xJf "$tmp/typst.tar.xz" -C "$target" --strip-components=1 --wildcards '*/typst'
