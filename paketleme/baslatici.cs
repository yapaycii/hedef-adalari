// Hedef Adaları başlatıcıları: tek kaynak, üç .exe. paketle.py derler (Windows'taki hazır csc.exe ile, C# 5).
//   /define:KUR;CLAUDE  -> "Claude ile kur.exe"      uygulama\kur.ps1 -Claude çalıştırır (görünür pencere)
//   /define:KUR         -> "Claude olmadan kur.exe"  uygulama\kur.ps1 çalıştırır (görünür pencere)
//   (tanımsız)          -> "Hedef Adaları.exe"       node server.js --ac (gizli) ile uygulamayı açar
// Simgeyi /win32icon verir. Exe yalnız bu işleri yapar; ağ bağlantısı kurmaz, dosya yazmaz.
using System;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Reflection;
using System.Text.RegularExpressions;
using System.Windows.Forms;

[assembly: AssemblyTitle("Hedef Adaları")]
[assembly: AssemblyProduct("Hedef Adaları")]
[assembly: AssemblyDescription("Hedef Adaları")]

static class Baslatici
{
    static readonly bool TR = CultureInfo.CurrentUICulture.Name.StartsWith("tr", StringComparison.OrdinalIgnoreCase);
    static string M(string tr, string en) { return TR ? tr : en; }
    static void Uyar(string tr, string en) { MessageBox.Show(M(tr, en), "Hedef Adaları", MessageBoxButtons.OK, MessageBoxIcon.Information); }

    [STAThread]
    static int Main()
    {
        string kok = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
        string uyg = Path.Combine(kok, "uygulama");
        string gecici = Path.GetTempPath();

        // WinRAR ya da Windows zip'in içinden çift tıklanınca dosyalar geçici klasörde tek tek açılır; kurulum orada çalışmaz.
        bool zipIci = kok.StartsWith(gecici, StringComparison.OrdinalIgnoreCase) &&
            Regex.IsMatch(kok.Substring(gecici.Length), @"^(Rar\$|7z|Temp\d+_[^\\]*\.zip)", RegexOptions.IgnoreCase);
        if (!File.Exists(Path.Combine(uyg, "server.js")) || zipIci)
        {
            Uyar("Önce klasörü zip'ten çıkar: zip'i açıp \"Hedef Adaları\" klasörünü masaüstüne sürükle, sonra o klasördeki dosyayı çift tıkla.",
                 "Extract the folder from the zip first: open the zip, drag the \"Hedef Adaları\" folder to your desktop, then double-click the file inside that folder.");
            return 1;
        }

        try
        {
#if KUR
            string betik = Path.Combine(uyg, "kur.ps1");
#if CLAUDE
            string ek = " -Claude";
#else
            string ek = "";
#endif
            ProcessStartInfo k = new ProcessStartInfo("powershell.exe", "-NoProfile -ExecutionPolicy Bypass -File \"" + betik + "\"" + ek);
            k.UseShellExecute = false;
            k.WorkingDirectory = kok;
            Process.Start(k);
#else
            string node = NodeBul();
            if (node == null)
            {
                Uyar("Hedef Adaları henüz kurulmamış görünüyor (Node.js bulunamadı). Önce bu klasördeki \"Claude olmadan kur\" ya da \"Claude ile kur\" dosyasını çalıştır.",
                     "Hedef Adaları doesn't seem to be installed yet (Node.js was not found). First run \"Claude olmadan kur\" (without Claude) or \"Claude ile kur\" (with Claude) in this folder.");
                return 1;
            }
            // Yalnız --port=NNNN geçirilir (kapı başka programdaysa kısayola eklenebilir).
            string ek = "";
            foreach (string x in Environment.GetCommandLineArgs())
            {
                int n;
                if (x.StartsWith("--port=") && int.TryParse(x.Substring(7), out n) && n > 1023 && n < 65536) ek = " --port=" + n;
            }
            ProcessStartInfo b = new ProcessStartInfo(node, "server.js --ac" + ek);
            b.UseShellExecute = false;
            b.CreateNoWindow = true;
            b.WindowStyle = ProcessWindowStyle.Hidden;
            b.WorkingDirectory = uyg;
            Process.Start(b);
#endif
        }
        catch (Exception e)
        {
            Uyar("Başlatılamadı: " + e.Message, "Could not start: " + e.Message);
            return 1;
        }
        return 0;
    }

    // node.exe: önce PATH (bu işlemin, makinenin ve kullanıcının; kurulumdan hemen sonra işlem PATH'i eski kalabilir), sonra bilinen yerler.
    static string NodeBul()
    {
        string yol = Environment.GetEnvironmentVariable("PATH") + ";" +
                     Environment.GetEnvironmentVariable("PATH", EnvironmentVariableTarget.Machine) + ";" +
                     Environment.GetEnvironmentVariable("PATH", EnvironmentVariableTarget.User);
        foreach (string p in yol.Split(';'))
        {
            string d = p.Trim().Trim('"');
            if (d.Length == 0) continue;
            try { string f = Path.Combine(Environment.ExpandEnvironmentVariables(d), "node.exe"); if (File.Exists(f)) return f; } catch { }
        }
        string[] adaylar = {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "nodejs\\node.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs\\nodejs\\node.exe"),
            Environment.ExpandEnvironmentVariables("%NVM_SYMLINK%\\node.exe")
        };
        foreach (string f in adaylar) if (File.Exists(f)) return f;
        return null;
    }
}
