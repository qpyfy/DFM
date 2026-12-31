using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Runtime.InteropServices;
using System.Security.Principal;
using System.Text.RegularExpressions;
using System.Windows.Forms;
using Microsoft.Win32;

namespace SmtDfmEdgeInstaller
{
    static class Program
    {
        // Replaced automatically by build_edge_store.py --ext-id <32-char-id>
        public const string BAKED_EXTENSION_ID = "__EDGE_STORE_EXTENSION_ID__";
        public const string APP_VERSION = "__APP_VERSION__";
        public const string ERP_URL = "https://nw.jlcerp.com/";
        public const string EDGE_UPDATE_URL = "https://edge.microsoft.com/extensionwebstorebase/v1/crx";
        public const string EDGE_POLICY_SUBKEY = @"SOFTWARE\Policies\Microsoft\Edge\ExtensionInstallForcelist";

        [DllImport("user32.dll")]
        private static extern bool SetProcessDPIAware();

        [STAThread]
        static void Main(string[] args)
        {
            try { SetProcessDPIAware(); } catch { }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            bool autoInstall = false;
            bool autoUninstall = false;
            string cliExtId = null;
            for (int i = 0; i < args.Length; i++)
            {
                string a = args[i] ?? "";
                if (a.Equals("--auto-install", StringComparison.OrdinalIgnoreCase)) autoInstall = true;
                else if (a.Equals("--auto-uninstall", StringComparison.OrdinalIgnoreCase)) autoUninstall = true;
                else if (a.Equals("--ext-id", StringComparison.OrdinalIgnoreCase) && i + 1 < args.Length)
                {
                    cliExtId = args[++i];
                }
            }

            Application.Run(new InstallerForm(cliExtId, autoInstall, autoUninstall));
        }

        public static bool IsAdministrator()
        {
            try
            {
                using (WindowsIdentity id = WindowsIdentity.GetCurrent())
                {
                    WindowsPrincipal p = new WindowsPrincipal(id);
                    return p.IsInRole(WindowsBuiltInRole.Administrator);
                }
            }
            catch { return false; }
        }

        public static bool IsValidExtId(string id)
        {
            return !string.IsNullOrWhiteSpace(id) && Regex.IsMatch(id.Trim(), "^[a-p]{32}$");
        }

        public static string ResolveExtensionId(string cliOverride)
        {
            if (IsValidExtId(cliOverride)) return cliOverride.Trim().ToLowerInvariant();
            if (IsValidExtId(BAKED_EXTENSION_ID)) return BAKED_EXTENSION_ID.Trim().ToLowerInvariant();
            try
            {
                string sidecar = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "edge_store_id.txt");
                if (File.Exists(sidecar))
                {
                    string raw = File.ReadAllText(sidecar).Trim().ToLowerInvariant();
                    if (IsValidExtId(raw)) return raw;
                }
            }
            catch { }
            return "";
        }

        public static string FindEdgeExe()
        {
            string[] candidates = new[]
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Microsoft\Edge\Application\msedge.exe")
            };
            foreach (string p in candidates)
            {
                if (File.Exists(p)) return p;
            }
            return "";
        }

        public static string GetEdgeVersion(string edgePath)
        {
            if (string.IsNullOrEmpty(edgePath) || !File.Exists(edgePath)) return "";
            try
            {
                FileVersionInfo fvi = FileVersionInfo.GetVersionInfo(edgePath);
                return fvi.ProductVersion ?? "";
            }
            catch { return ""; }
        }

        public static bool IsPolicyInstalled(string extId)
        {
            if (!IsValidExtId(extId)) return false;
            try
            {
                using (RegistryKey key = Registry.LocalMachine.OpenSubKey(EDGE_POLICY_SUBKEY, false))
                {
                    if (key == null) return false;
                    foreach (string name in key.GetValueNames())
                    {
                        string val = Convert.ToString(key.GetValue(name) ?? "");
                        if (val.StartsWith(extId, StringComparison.OrdinalIgnoreCase))
                            return true;
                    }
                }
            }
            catch { }
            return false;
        }

        public static void InstallPolicy(string extId)
        {
            if (!IsValidExtId(extId)) throw new InvalidOperationException("无效的 32 位微软商店扩展 ID。");
            string targetValue = extId + ";" + EDGE_UPDATE_URL;

            using (RegistryKey key = Registry.LocalMachine.CreateSubKey(EDGE_POLICY_SUBKEY, true))
            {
                if (key == null) throw new InvalidOperationException("无法打开 Edge 策略注册表项，请以管理员身份运行。");

                string existingSlot = null;
                int maxNum = 0;
                List<string> dupSlots = new List<string>();
                foreach (string name in key.GetValueNames())
                {
                    int n;
                    if (int.TryParse(name, out n) && n > maxNum) maxNum = n;
                    string val = Convert.ToString(key.GetValue(name) ?? "");
                    if (val.StartsWith(extId, StringComparison.OrdinalIgnoreCase))
                    {
                        if (existingSlot == null) existingSlot = name;
                        else dupSlots.Add(name);
                    }
                }
                foreach (string dup in dupSlots)
                {
                    try { key.DeleteValue(dup, false); } catch { }
                }

                string slot = existingSlot ?? (maxNum + 1).ToString();
                key.SetValue(slot, targetValue, RegistryValueKind.String);
            }
        }

        public static bool UninstallPolicy(string extId)
        {
            if (!IsValidExtId(extId)) return false;
            bool removed = false;
            using (RegistryKey key = Registry.LocalMachine.OpenSubKey(EDGE_POLICY_SUBKEY, true))
            {
                if (key == null) return false;
                List<string> toDelete = new List<string>();
                foreach (string name in key.GetValueNames())
                {
                    string val = Convert.ToString(key.GetValue(name) ?? "");
                    if (val.StartsWith(extId, StringComparison.OrdinalIgnoreCase))
                        toDelete.Add(name);
                }
                foreach (string name in toDelete)
                {
                    key.DeleteValue(name, false);
                    removed = true;
                }
            }
            return removed;
        }
    }

    public class InstallerForm : Form
    {
        private string _extId;
        private string _edgePath;
        private string _edgeVer;
        private readonly bool _autoInstall;
        private readonly bool _autoUninstall;
        private float _dpiScale = 1.0f;

        private int S(int px) { return (int)Math.Round(px * _dpiScale); }

        private Label _lblEdgeVal;
        private Label _lblIdVal;
        private Label _lblStateVal;
        private Panel _dotEdge;
        private Panel _dotId;
        private Panel _dotState;
        private Button _btnInstall;
        private Button _btnWebStore;
        private Button _btnUninstall;
        private Label _lblFootStatus;

        private static readonly Color ColBg = Color.FromArgb(248, 250, 252);
        private static readonly Color ColCard = Color.White;
        private static readonly Color ColBorder = Color.FromArgb(226, 232, 240);
        private static readonly Color ColInk1 = Color.FromArgb(15, 23, 42);
        private static readonly Color ColInk2 = Color.FromArgb(71, 85, 105);
        private static readonly Color ColAccent = Color.FromArgb(37, 99, 235);
        private static readonly Color ColAccentHover = Color.FromArgb(29, 78, 216);
        private static readonly Color ColOk = Color.FromArgb(5, 150, 105);
        private static readonly Color ColWarn = Color.FromArgb(217, 119, 6);
        private static readonly Color ColErr = Color.FromArgb(220, 38, 38);

        public InstallerForm(string cliExtId, bool autoInstall, bool autoUninstall)
        {
            _extId = Program.ResolveExtensionId(cliExtId);
            _edgePath = Program.FindEdgeExe();
            _edgeVer = Program.GetEdgeVersion(_edgePath);
            _autoInstall = autoInstall;
            _autoUninstall = autoUninstall;

            using (Graphics g = CreateGraphics())
            {
                _dpiScale = Math.Max(1.0f, g.DpiX / 96.0f);
            }

            Text = "SMT DFM ERP 增强插件一键安装器";
            AutoScaleMode = AutoScaleMode.None;
            ClientSize = new Size(S(560), S(470));
            FormBorderStyle = FormBorderStyle.FixedSingle;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            BackColor = ColBg;
            Font = new Font("Microsoft YaHei UI", 9.5f, FontStyle.Regular);
            DoubleBuffered = true;

            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

            BuildUi();
            RefreshStatus();

            Shown += (s, e) =>
            {
                if (_autoInstall) ExecuteInstall();
                else if (_autoUninstall) ExecuteUninstall();
            };
        }

        private void BuildUi()
        {
            // Top dark navy brand header
            Panel header = new Panel
            {
                Dock = DockStyle.Top,
                Height = S(96),
                BackColor = Color.FromArgb(15, 23, 42)
            };
            header.Paint += (s, e) =>
            {
                Graphics g = e.Graphics;
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (LinearGradientBrush br = new LinearGradientBrush(
                    header.ClientRectangle,
                    Color.FromArgb(15, 23, 42),
                    Color.FromArgb(30, 58, 138),
                    LinearGradientMode.Horizontal))
                {
                    g.FillRectangle(br, header.ClientRectangle);
                }

                // Draw crisp vector PCB icon (no emoji)
                Rectangle iconBox = new Rectangle(S(24), S(24), S(48), S(48));
                using (GraphicsPath gp = RoundedRect(iconBox, S(11)))
                using (SolidBrush bIcon = new SolidBrush(Color.FromArgb(37, 99, 235)))
                {
                    g.FillPath(bIcon, gp);
                }
                DrawVectorBars(g, iconBox);
            };

            Label lblTitle = new Label
            {
                Text = "SMT DFM ERP 增强插件",
                ForeColor = Color.White,
                BackColor = Color.Transparent,
                Font = new Font("Microsoft YaHei UI", 13.5f, FontStyle.Bold),
                AutoSize = true,
                Location = new Point(S(86), S(20))
            };
            string verText = Program.APP_VERSION.StartsWith("__") ? "v2.2.4" : ("v" + Program.APP_VERSION);
            Label lblSub = new Label
            {
                Text = "Microsoft Edge 官方商店一键部署向导  " + verText,
                ForeColor = Color.FromArgb(191, 219, 254),
                BackColor = Color.Transparent,
                Font = new Font("Microsoft YaHei UI", 9f),
                AutoSize = true,
                Location = new Point(S(87), S(54))
            };
            header.Controls.Add(lblTitle);
            header.Controls.Add(lblSub);
            Controls.Add(header);

            // Environment check card
            Panel card = new Panel
            {
                Location = new Point(S(24), S(114)),
                Size = new Size(S(512), S(158)),
                BackColor = ColCard
            };
            card.Paint += (s, e) =>
            {
                e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
                using (Pen p = new Pen(ColBorder, 1))
                {
                    e.Graphics.DrawRectangle(p, 0, 0, card.Width - 1, card.Height - 1);
                }
            };

            Label lblCardHead = new Label
            {
                Text = "当前电脑环境检查",
                ForeColor = ColInk1,
                Font = new Font("Microsoft YaHei UI", 9.5f, FontStyle.Bold),
                AutoSize = true,
                Location = new Point(S(18), S(14))
            };
            card.Controls.Add(lblCardHead);

            AddStatusRow(card, S(48), "Microsoft Edge 浏览器", out _dotEdge, out _lblEdgeVal);
            AddStatusRow(card, S(84), "微软商店扩展编号", out _dotId, out _lblIdVal);
            AddStatusRow(card, S(120), "当前部署状态", out _dotState, out _lblStateVal);
            Controls.Add(card);

            // Primary big one-click button
            _btnInstall = new Button
            {
                Text = "一键安装插件（推荐）",
                Location = new Point(S(24), S(290)),
                Size = new Size(S(512), S(52)),
                FlatStyle = FlatStyle.Flat,
                BackColor = ColAccent,
                ForeColor = Color.White,
                Font = new Font("Microsoft YaHei UI", 11.5f, FontStyle.Bold),
                Cursor = Cursors.Hand
            };
            _btnInstall.FlatAppearance.BorderSize = 0;
            _btnInstall.FlatAppearance.MouseOverBackColor = ColAccentHover;
            _btnInstall.Click += (s, e) => ExecuteInstall();
            Controls.Add(_btnInstall);

            // Secondary row: Store Web Install + Uninstall
            _btnWebStore = new Button
            {
                Text = "商店网页直装（免管理员）",
                Location = new Point(S(24), S(354)),
                Size = new Size(S(338), S(40)),
                FlatStyle = FlatStyle.Flat,
                BackColor = ColCard,
                ForeColor = ColInk1,
                Font = new Font("Microsoft YaHei UI", 9.5f, FontStyle.Regular),
                Cursor = Cursors.Hand
            };
            _btnWebStore.FlatAppearance.BorderColor = ColBorder;
            _btnWebStore.Click += (s, e) => OpenStoreWebPage();
            Controls.Add(_btnWebStore);

            _btnUninstall = new Button
            {
                Text = "卸载插件",
                Location = new Point(S(374), S(354)),
                Size = new Size(S(162), S(40)),
                FlatStyle = FlatStyle.Flat,
                BackColor = ColCard,
                ForeColor = ColErr,
                Font = new Font("Microsoft YaHei UI", 9.5f, FontStyle.Regular),
                Cursor = Cursors.Hand
            };
            _btnUninstall.FlatAppearance.BorderColor = Color.FromArgb(254, 202, 202);
            _btnUninstall.Click += (s, e) => ExecuteUninstall();
            Controls.Add(_btnUninstall);

            // Footer hint
            _lblFootStatus = new Label
            {
                Location = new Point(S(24), S(408)),
                Size = new Size(S(512), S(48)),
                ForeColor = ColInk2,
                Font = new Font("Microsoft YaHei UI", 8.8f),
                Text = "提示：点击上方蓝色按钮后按提示点「是」即可完成，全程无需手动找文件或开开发者模式。"
            };
            Controls.Add(_lblFootStatus);
        }

        private void AddStatusRow(Panel parent, int y, string label, out Panel dot, out Label valLbl)
        {
            int dotSz = S(9);
            Panel d = new Panel
            {
                Location = new Point(S(18), y + S(8)),
                Size = new Size(dotSz + 1, dotSz + 1),
                BackColor = Color.Transparent,
                Tag = ColInk2
            };
            d.Paint += (s, e) =>
            {
                e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
                Color c = (d.Tag is Color) ? (Color)d.Tag : ColInk2;
                using (SolidBrush br = new SolidBrush(c))
                {
                    e.Graphics.FillEllipse(br, 0, 0, dotSz, dotSz);
                }
            };
            Label lName = new Label
            {
                Text = label,
                ForeColor = ColInk2,
                AutoSize = true,
                Location = new Point(S(36), y + S(2))
            };
            Label lVal = new Label
            {
                Text = "检测中...",
                ForeColor = ColInk1,
                Font = new Font("Microsoft YaHei UI", 9.2f, FontStyle.Bold),
                AutoSize = false,
                Size = new Size(S(284), S(28)),
                TextAlign = ContentAlignment.MiddleRight,
                Location = new Point(S(210), y - S(1))
            };
            parent.Controls.Add(d);
            parent.Controls.Add(lName);
            parent.Controls.Add(lVal);
            dot = d;
            valLbl = lVal;
        }

        private void SetDotColor(Panel dot, Color c)
        {
            dot.Tag = c;
            dot.Invalidate();
        }

        private void RefreshStatus()
        {
            if (!string.IsNullOrEmpty(_edgePath))
            {
                SetDotColor(_dotEdge, ColOk);
                _lblEdgeVal.Text = "已就绪" + (string.IsNullOrEmpty(_edgeVer) ? "" : (" (" + _edgeVer + ")"));
                _lblEdgeVal.ForeColor = ColOk;
            }
            else
            {
                SetDotColor(_dotEdge, ColErr);
                _lblEdgeVal.Text = "未检测到 Microsoft Edge";
                _lblEdgeVal.ForeColor = ColErr;
            }

            bool hasId = Program.IsValidExtId(_extId);
            if (hasId)
            {
                SetDotColor(_dotId, ColOk);
                _lblIdVal.Text = _extId.Substring(0, 8) + "..." + _extId.Substring(24);
                _lblIdVal.ForeColor = ColInk1;
            }
            else
            {
                SetDotColor(_dotId, ColWarn);
                _lblIdVal.Text = "待绑定商店 ID（联系管理员）";
                _lblIdVal.ForeColor = ColWarn;
            }

            bool installed = hasId && Program.IsPolicyInstalled(_extId);
            if (installed)
            {
                SetDotColor(_dotState, ColOk);
                _lblStateVal.Text = "已部署（Edge 自动生效与静默更新）";
                _lblStateVal.ForeColor = ColOk;
                _btnInstall.Text = "重新修复安装 / 打开 ERP";
            }
            else
            {
                SetDotColor(_dotState, hasId ? ColAccent : ColInk2);
                _lblStateVal.Text = hasId ? "尚未安装" : "等待绑定商店 ID";
                _lblStateVal.ForeColor = ColInk2;
                _btnInstall.Text = "一键安装插件（推荐）";
            }
        }

        private bool EnsureStoreIdReady()
        {
            if (Program.IsValidExtId(_extId)) return true;
            MessageBox.Show(
                "本安装器尚未绑定微软商店 32 位扩展 ID。\n\n" +
                "管理员请按以下步骤绑定后重新分发给工人：\n" +
                "1. 上传 smt-dfm-edge-store-*.zip 到 Microsoft Partner Center（选 Hidden 隐藏上架）；\n" +
                "2. 复制审核通过后的 32 位扩展 ID；\n" +
                "3. 运行：python build_edge_store.py --ext-id <你的32位ID>\n" +
                "   （或直接在本程序同目录放一个 edge_store_id.txt 写入该 ID）。",
                "尚未绑定微软商店扩展 ID",
                MessageBoxButtons.OK,
                MessageBoxIcon.Information
            );
            return false;
        }

        private bool ElevateSelf(string flag)
        {
            try
            {
                ProcessStartInfo psi = new ProcessStartInfo
                {
                    FileName = Application.ExecutablePath,
                    Arguments = flag + " --ext-id " + _extId,
                    UseShellExecute = true,
                    Verb = "runas"
                };
                Process.Start(psi);
                Application.Exit();
                return true;
            }
            catch
            {
                _lblFootStatus.ForeColor = ColWarn;
                _lblFootStatus.Text = "已取消管理员授权。如果本机没有管理员权限，请直接点击「商店网页直装（免管理员）」。";
                return false;
            }
        }

        private void ExecuteInstall()
        {
            if (!EnsureStoreIdReady()) return;
            if (string.IsNullOrEmpty(_edgePath))
            {
                MessageBox.Show("未在本机找到 Microsoft Edge 浏览器，请先安装新版 Edge。", "提示", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            if (!Program.IsAdministrator())
            {
                ElevateSelf("--auto-install");
                return;
            }

            try
            {
                Program.InstallPolicy(_extId);
                RefreshStatus();
                _lblFootStatus.ForeColor = ColOk;
                _lblFootStatus.Text = "安装成功！Edge 将自动从官方商店拉取并永久保持最新。";

                DialogResult ans = MessageBox.Show(
                    "SMT DFM 增强插件已部署成功！\n\n" +
                    "需要重启一下 Edge 浏览器才会立即生效。\n" +
                    "点击「是」将自动重启 Edge 并直接打开嘉立创 ERP 页面。",
                    "安装成功",
                    MessageBoxButtons.YesNo,
                    MessageBoxIcon.Information
                );
                if (ans == DialogResult.Yes)
                {
                    RestartEdgeAndOpen(Program.ERP_URL);
                }
            }
            catch (Exception ex)
            {
                _lblFootStatus.ForeColor = ColErr;
                _lblFootStatus.Text = "写入策略失败：" + ex.Message;
                MessageBox.Show(
                    "写入安装策略失败：\n" + ex.Message + "\n\n可改点「商店网页直装（免管理员）」直接安装。",
                    "安装失败",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
            }
        }

        private void ExecuteUninstall()
        {
            if (!EnsureStoreIdReady()) return;
            if (!Program.IsAdministrator())
            {
                ElevateSelf("--auto-uninstall");
                return;
            }
            try
            {
                bool removed = Program.UninstallPolicy(_extId);
                RefreshStatus();
                _lblFootStatus.ForeColor = ColInk2;
                _lblFootStatus.Text = removed
                    ? "已卸载插件策略，重启 Edge 后即移除。"
                    : "本机当前未安装该插件策略。";
                MessageBox.Show(
                    removed ? "已清理本插件部署策略，重启 Edge 浏览器即可彻底移除。" : "未检测到本插件策略记录。",
                    "卸载结果",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Information
                );
            }
            catch (Exception ex)
            {
                MessageBox.Show("卸载失败：" + ex.Message, "错误", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        private void OpenStoreWebPage()
        {
            if (!EnsureStoreIdReady()) return;
            string storeUrl = "https://microsoftedge.microsoft.com/addons/detail/" + _extId;
            LaunchInEdge(storeUrl);
            _lblFootStatus.ForeColor = ColAccent;
            _lblFootStatus.Text = "已在 Edge 打开官方商店页，请点击页面中的「获取」→「添加扩展」即可完成！";
        }

        private void LaunchInEdge(string url)
        {
            try
            {
                if (!string.IsNullOrEmpty(_edgePath))
                    Process.Start(_edgePath, url);
                else
                    Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
            }
            catch (Exception ex)
            {
                MessageBox.Show("无法打开浏览器：" + ex.Message, "提示", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            }
        }

        private void RestartEdgeAndOpen(string url)
        {
            try
            {
                foreach (Process p in Process.GetProcessesByName("msedge"))
                {
                    try { p.CloseMainWindow(); } catch { }
                }
                System.Threading.Thread.Sleep(900);
                foreach (Process p in Process.GetProcessesByName("msedge"))
                {
                    try { if (!p.HasExited) p.Kill(); } catch { }
                }
                System.Threading.Thread.Sleep(400);
            }
            catch { }
            LaunchInEdge(url);
        }

        private static GraphicsPath RoundedRect(Rectangle r, int rad)
        {
            int d = rad * 2;
            GraphicsPath gp = new GraphicsPath();
            gp.AddArc(r.X, r.Y, d, d, 180, 90);
            gp.AddArc(r.Right - d, r.Y, d, d, 270, 90);
            gp.AddArc(r.Right - d, r.Bottom - d, d, d, 0, 90);
            gp.AddArc(r.X, r.Bottom - d, d, d, 90, 90);
            gp.CloseFigure();
            return gp;
        }

        private void DrawVectorBars(Graphics g, Rectangle r)
        {
            int x0 = r.X + S(10);
            float pw = 3.2f * _dpiScale;
            using (Pen p1 = new Pen(Color.FromArgb(249, 115, 22), pw) { StartCap = LineCap.Round, EndCap = LineCap.Round })
            using (Pen p2 = new Pen(Color.FromArgb(6, 182, 212), pw) { StartCap = LineCap.Round, EndCap = LineCap.Round })
            using (Pen p3 = new Pen(Color.FromArgb(192, 132, 252), pw) { StartCap = LineCap.Round, EndCap = LineCap.Round })
            {
                g.DrawLine(p1, x0, r.Y + S(14), r.Right - S(10), r.Y + S(14));
                g.DrawLine(p2, x0, r.Y + S(24), r.Right - S(15), r.Y + S(24));
                g.DrawLine(p3, x0, r.Y + S(34), r.Right - S(8), r.Y + S(34));
            }
        }
    }
}
