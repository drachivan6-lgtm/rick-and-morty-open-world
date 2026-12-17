"""Builds "The Garage.exe": one file with the built game (docs/) inside.
Run `npm run build` first, then `python app/build.py`."""
import pathlib, subprocess, sys, tempfile, zipfile

APP = pathlib.Path(__file__).resolve().parent
ROOT = APP.parent
DIST = ROOT / "docs"
CSC = r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"


def main():
    if not (DIST / "index.html").exists():
        sys.exit("docs/ is missing: run `npm run build` first.")
    out = ROOT / "The Garage.exe"
    dlls = APP / "webview2"
    core, forms = dlls / "Microsoft.Web.WebView2.Core.dll", dlls / "Microsoft.Web.WebView2.WinForms.dll"
    with tempfile.TemporaryDirectory() as tmp:
        game = pathlib.Path(tmp) / "game.zip"
        with zipfile.ZipFile(game, "w", zipfile.ZIP_DEFLATED) as z:
            for p in sorted(DIST.rglob("*")):
                if p.is_file():
                    z.write(p, p.relative_to(DIST).as_posix())
        command = [
            CSC, "/nologo", "/target:winexe", "/platform:x64", "/optimize+", "/codepage:65001", "/utf8output",
            f"/out:{out}", f"/win32manifest:{APP / 'app.manifest'}",
            f"/reference:{core}", f"/reference:{forms}", "/reference:System.IO.Compression.dll",
            f"/resource:{game},game.zip",
            *(f"/resource:{p},{p.name}" for p in (core, forms, dlls / "WebView2Loader.dll")),
            str(APP / "Garage.cs"),
        ]
        r = subprocess.run(command, capture_output=True, text=True, encoding="utf-8")
    print(r.stdout + r.stderr, end="")
    if r.returncode:
        sys.exit("Build failed. If the game is running, close it first.")
    print(f"{out}  {out.stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()

