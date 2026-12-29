// Hedef Adaları başlatıcıları: tek kaynak, iki .exe. paketle.py derler (Windows'taki hazır csc.exe ile, C# 5).
//   /define:CLAUDE -> "Claude ile kur.exe"      uygulama\kur.ps1 -Claude çalıştırır (görünür pencere)
//   (tanımsız)     -> "Claude olmadan kur.exe"  uygulama\kur.ps1 çalıştırır (görünür pencere)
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
        }
        catch (Exception e)
        {
            Uyar("Başlatılamadı: " + e.Message, "Could not start: " + e.Message);
            return 1;
        }
        return 0;
    }
}
