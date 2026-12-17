// Windows shell of the simulator: one window with WebView2 inside. The game files are embedded in the .exe (game.zip)
// and are answered from memory, so there is no local server and no internet. Built by build.py with the C# 5 compiler
// that ships with Windows: keep to C# 5 syntax.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("The Garage")]
[assembly: AssemblyProduct("The Garage")]
[assembly: AssemblyDescription("The Garage: first-person Rick and Morty fan game")]
[assembly: AssemblyVersion("0.3.0.0")]
[assembly: AssemblyFileVersion("0.3.0.0")]

static class Program
{
    public const string Title = "The Garage";

    // Settings of the player (WebView2 profile) and the unpacked native loader live here.
    public static readonly string DataDir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
#if TEST
        "TheGarageTest");
#else
        "TheGarage");
#endif

    [STAThread]
    static void Main()
    {
        bool first;
        using (new Mutex(true, "TheGarage" + Path.GetFileName(DataDir), out first))
        {
            if (!first) { ShowRunningWindow(); return; }
            AppDomain.CurrentDomain.AssemblyResolve += ResolveEmbedded;
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            try { Run(); }
            catch (Exception e) { Fail(e); }
        }
    }

    // Separate method: WebView2 types may only be touched after ResolveEmbedded is in place.
    [MethodImpl(MethodImplOptions.NoInlining)]
    static void Run()
    {
        Application.Run(new GameWindow());
    }

    public static void Fail(Exception e)
    {
        bool noRuntime = e.GetType().Name == "WebView2RuntimeNotFoundException";
        MessageBox.Show(noRuntime
            ? "На этом компьютере нет компонента Microsoft Edge WebView2.\n\nОн бесплатный: найди на сайте Microsoft " +
              "«WebView2 Runtime», установи и запусти «The Garage» снова."
            : "«The Garage» не запустилось.\n\n" + e.Message,
            Title, MessageBoxButtons.OK, MessageBoxIcon.Error);
    }

    public static byte[] Resource(string name)
    {
        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        {
            if (s == null) return null;
            using (var m = new MemoryStream()) { s.CopyTo(m); return m.ToArray(); }
        }
    }

    static Assembly ResolveEmbedded(object sender, ResolveEventArgs args)
    {
        byte[] bytes = Resource(new AssemblyName(args.Name).Name + ".dll");
        return bytes == null ? null : Assembly.Load(bytes);
    }

    static void ShowRunningWindow()
    {
        Process me = Process.GetCurrentProcess();
        foreach (Process p in Process.GetProcessesByName(me.ProcessName))
        {
            if (p.Id == me.Id || p.MainWindowHandle == IntPtr.Zero) continue;
            if (IsIconic(p.MainWindowHandle)) ShowWindow(p.MainWindowHandle, 9 /* SW_RESTORE */);
            SetForegroundWindow(p.MainWindowHandle);
        }
    }

    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr window);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr window, int command);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr window);
}

class GameWindow : Form
{
    // ".example" is reserved and never exists on the internet. https makes it a secure page: gamepads need that.
    const string Origin = "https://garage.example/";

    readonly Dictionary<string, byte[]> files = new Dictionary<string, byte[]>(StringComparer.Ordinal);
    readonly WebView2 view = new WebView2();
    bool fullscreen;
    FormWindowState stateBefore;

    public GameWindow()
    {
        Text = Program.Title;
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = Color.FromArgb(0x14, 0x18, 0x24);
        ClientSize = new Size(1280, 720);
        MinimumSize = new Size(800, 500);
        StartPosition = FormStartPosition.CenterScreen;
        WindowState = FormWindowState.Maximized;
#if TEST
        // Out of sight, so that a check does not get in the way of whoever is at the computer.
        WindowState = FormWindowState.Normal;
        StartPosition = FormStartPosition.Manual;
        Location = new Point(-20000, 0);
        ShowInTaskbar = false;
#endif
        view.Dock = DockStyle.Fill;
        view.DefaultBackgroundColor = BackColor;
        Controls.Add(view);
        LoadFiles();
    }

#if TEST
    protected override bool ShowWithoutActivation { get { return true; } }
#endif

    void LoadFiles()
    {
        using (var zip = new ZipArchive(new MemoryStream(Program.Resource("game.zip")), ZipArchiveMode.Read))
            foreach (ZipArchiveEntry entry in zip.Entries)
                using (Stream s = entry.Open())
                using (var m = new MemoryStream())
                {
                    s.CopyTo(m);
                    files[entry.FullName] = m.ToArray();
                }
    }

    protected override async void OnLoad(EventArgs e)
    {
        base.OnLoad(e);
        try
        {
            CoreWebView2Environment.SetLoaderDllFolderPath(UnpackLoader());
            string flags = "--autoplay-policy=no-user-gesture-required";
#if TEST
            flags += " --mute-audio --disable-features=CalculateNativeWinOcclusion"; // keep drawing off the screen
#endif
            var options = new CoreWebView2EnvironmentOptions(flags);
            CoreWebView2Environment env = await CoreWebView2Environment.CreateAsync(
                null, Path.Combine(Program.DataDir, "profile"), options);
            await view.EnsureCoreWebView2Async(env);
            CoreWebView2 core = view.CoreWebView2;

            CoreWebView2Settings s = core.Settings;
            s.AreDefaultContextMenusEnabled = false;
            s.AreDevToolsEnabled = false;
            s.AreBrowserAcceleratorKeysEnabled = false; // F5, Ctrl+P and the like must not disturb a flight
            s.IsStatusBarEnabled = false;
            s.IsZoomControlEnabled = false;
            s.IsPinchZoomEnabled = false;
            s.IsSwipeNavigationEnabled = false;
            s.IsReputationCheckingRequired = false;

            core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += (o, a) => Answer(env, a);
            core.NavigationStarting += (o, a) => { a.Cancel = !a.Uri.StartsWith(Origin, StringComparison.Ordinal); };
            core.NewWindowRequested += (o, a) => { a.Handled = true; };
            core.ProcessFailed += (o, a) =>
            {
                if (a.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited) core.Reload();
            };
            core.WebMessageReceived += (o, a) => OnMessage(a.TryGetWebMessageAsString());
            core.NavigationCompleted += (o, a) => view.Focus();
            await core.AddScriptToExecuteOnDocumentCreatedAsync(
                "addEventListener('keydown', (e) => { if (e.code === 'F11' && !e.repeat) " +
                "chrome.webview.postMessage('fullscreen'); });");
#if TEST
            await core.AddScriptToExecuteOnDocumentCreatedAsync(
                "addEventListener('DOMContentLoaded', () => import('/tests/app-check.js'));");
            core.Navigate(Origin + "index.html?check");
#else
            core.Navigate(Origin + "index.html");
#endif
        }
        catch (Exception error)
        {
            Program.Fail(error);
            Close();
        }
    }

    // Native code cannot be loaded from memory, so this one file goes to disk.
    static string UnpackLoader()
    {
        string dir = Path.Combine(Program.DataDir, "bin");
        string path = Path.Combine(dir, "WebView2Loader.dll");
        byte[] bytes = Program.Resource("WebView2Loader.dll");
        Directory.CreateDirectory(dir);
        if (!File.Exists(path) || new FileInfo(path).Length != bytes.Length) File.WriteAllBytes(path, bytes);
        return dir;
    }

    void Answer(CoreWebView2Environment env, CoreWebView2WebResourceRequestedEventArgs a)
    {
        var uri = new Uri(a.Request.Uri);
        if (uri.Scheme == "data" || uri.Scheme == "blob") return;
        byte[] body = null;
        if (a.Request.Uri.StartsWith(Origin, StringComparison.Ordinal))
            files.TryGetValue(Uri.UnescapeDataString(uri.AbsolutePath).TrimStart('/'), out body);
        // Everything else, the internet included, gets 404.
        a.Response = body == null
            ? env.CreateWebResourceResponse(null, 404, "Not Found", "")
            : env.CreateWebResourceResponse(new MemoryStream(body), 200, "OK",
                "Content-Type: " + TypeOf(uri.AbsolutePath) + "\r\nCache-Control: no-store");
    }

    static string TypeOf(string path)
    {
        switch (Path.GetExtension(path))
        {
            case ".html": return "text/html; charset=utf-8";
            case ".js": return "text/javascript; charset=utf-8";
            case ".css": return "text/css; charset=utf-8";
            case ".json": return "application/json";
            case ".svg": return "image/svg+xml";
            case ".png": return "image/png";
            case ".jpg": return "image/jpeg";
            case ".glb": return "model/gltf-binary";
            case ".mp3": return "audio/mpeg";
            case ".webp": return "image/webp";
            case ".woff2": return "font/woff2";
            case ".woff": return "font/woff";
            case ".ogg": return "audio/ogg";
            case ".wasm": return "application/wasm";
            case ".txt": return "text/plain; charset=utf-8";
            case ".md": return "text/plain; charset=utf-8";
            default: return "application/octet-stream";
        }
    }

    void OnMessage(string message)
    {
        if (message == "fullscreen") ToggleFullscreen();
#if TEST
        else if (message.StartsWith("report:"))
        {
            File.WriteAllText(Path.Combine(Path.GetDirectoryName(Application.ExecutablePath), "report.json"),
                message.Substring(7));
            Close();
        }
#endif
    }

    void ToggleFullscreen()
    {
        fullscreen = !fullscreen;
        if (fullscreen)
        {
            stateBefore = WindowState;
            WindowState = FormWindowState.Normal; // a maximized window would stop above the taskbar
            FormBorderStyle = FormBorderStyle.None;
            WindowState = FormWindowState.Maximized;
        }
        else
        {
            FormBorderStyle = FormBorderStyle.Sizable;
            WindowState = stateBefore;
        }
        view.Focus();
    }

    protected override void OnResize(EventArgs e)
    {
        base.OnResize(e);
        view.Visible = WindowState != FormWindowState.Minimized; // hidden page: the game pauses itself
    }

    protected override void OnActivated(EventArgs e)
    {
        base.OnActivated(e);
        view.Focus();
    }
}
