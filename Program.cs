using System.Diagnostics;

// Visual Studio starts this launcher. Node.js runs the dashboard and API.
var folder = new DirectoryInfo(AppContext.BaseDirectory);
while (folder is not null && !File.Exists(Path.Combine(folder.FullName, "server.js")))
    folder = folder.Parent;

if (folder is null)
{
    Console.Error.WriteLine("Could not find Wiremit's server.js.");
    return 1;
}

var localNode = Path.Combine(folder.FullName, ".local", "node.exe");
var start = new ProcessStartInfo
{
    FileName = File.Exists(localNode) ? localNode : "node",
    WorkingDirectory = folder.FullName,
    UseShellExecute = false,
    RedirectStandardError = true,
    RedirectStandardInput = true,
};
start.ArgumentList.Add("server.js");
start.Environment.TryAdd("PORT", "3307");
start.Environment["WIREMIT_VISUAL_STUDIO"] = "1";

try
{
    using var server = Process.Start(start)!;
    var errorTask = server.StandardError.ReadToEndAsync();
    Console.CancelKeyPress += (_, e) =>
    {
        e.Cancel = true;
        if (!server.HasExited) server.Kill();
    };
    await server.WaitForExitAsync();
    var error = await errorTask;
    if (!string.IsNullOrWhiteSpace(error))
    {
        File.WriteAllText(Path.Combine(folder.FullName, "wiremit-startup.log"), error);
        Console.Error.WriteLine(error);
    }
    return server.ExitCode;
}
catch (System.ComponentModel.Win32Exception error)
{
    File.WriteAllText(Path.Combine(folder.FullName, "wiremit-startup.log"), error.ToString());
    Console.Error.WriteLine("Install Node.js 24 or newer and restart Visual Studio.");
    return 1;
}


