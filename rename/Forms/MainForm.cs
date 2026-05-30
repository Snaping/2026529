using BatchRename.Models;
using BatchRename.Services;

namespace BatchRename.Forms;

public partial class MainForm : Form
{
    private readonly FileLoader _fileLoader = new();
    private readonly RenameEngine _renameEngine = new();
    private readonly UndoRedoManager _undoRedo = new();
    private readonly SchemeManager _schemeManager = new();

    private List<FileItem> _files = new();
    private List<FileItem> _previewFiles = new();
    private List<RenameRuleBase> _rules = new();

    private int _ruleSortColumn = 0;
    private SortOrder _ruleSortOrder = SortOrder.Ascending;
    private int _fileSortColumn = 0;
    private SortOrder _fileSortOrder = SortOrder.Ascending;

    private static readonly Color ColorChanged = Color.FromArgb(220, 255, 220);
    private static readonly Color ColorConflict = Color.FromArgb(255, 220, 220);
    private static readonly Color ColorUnchanged = Color.White;
    private static readonly Color ColorNewName = Color.FromArgb(0, 100, 0);
    private static readonly Color ColorConflictText = Color.FromArgb(180, 0, 0);

    public MainForm()
    {
        InitializeComponent();
        lvFiles.OwnerDraw = true;
        lvRules.OwnerDraw = false;
        lvRules.CheckBoxes = true;
        lvRules.ItemCheck += lvRules_ItemCheck;
    }

    private void MainForm_Load(object sender, EventArgs e)
    {
        InitializeAddRuleMenu();
        UpdateUIState();
    }

    private void InitializeAddRuleMenu()
    {
        var menu = btnAddRuleDropDown.DropDown;
        string[] ruleNames = { "序号规则", "替换规则", "删除规则", "正则表达式", "大小写转换", "日期时间", "元数据" };
        for (int i = 0; i < ruleNames.Length; i++)
        {
            int index = i;
            var item = new ToolStripMenuItem(ruleNames[i]);
            item.Click += (s, e) => AddRule((RuleType)index);
            menu.Items.Add(item);
        }
        btnAddRuleDropDown.Click += btnAddRuleDropDown_Click;
    }

    private void btnAddFiles_Click(object sender, EventArgs e)
    {
        openFileDialog.Multiselect = true;
        openFileDialog.Filter = "所有文件|*.*";
        if (openFileDialog.ShowDialog(this) == DialogResult.OK)
        {
            AddFiles(openFileDialog.FileNames);
        }
    }

    private void btnAddFolder_Click(object sender, EventArgs e)
    {
        if (folderBrowserDialog.ShowDialog(this) == DialogResult.OK)
        {
            AddFiles(new[] { folderBrowserDialog.SelectedPath });
        }
    }

    private void AddFiles(IEnumerable<string> paths)
    {
        var newFiles = _fileLoader.LoadFiles(paths);
        foreach (var file in newFiles)
        {
            file.Index = _files.Count;
            _files.Add(file);
        }
        RefreshPreview();
        UpdateStatus("已添加 " + newFiles.Count + " 个文件");
    }

    private void btnAddRuleDropDown_Click(object? sender, EventArgs e)
    {
        using var form = new RuleEditForm();
        if (form.ShowDialog(this) == DialogResult.OK)
        {
            form.Rule.Order = _rules.Count;
            _rules.Add(form.Rule);
            RefreshRulesList();
            RefreshPreview();
            UpdateStatus("已添加规则: " + form.Rule.Name);
        }
    }

    private void AddRule(RuleType type)
    {
        RenameRuleBase rule = type switch
        {
            RuleType.Sequence => new SequenceRule { Name = "序号规则" },
            RuleType.Replace => new ReplaceRule { Name = "替换规则" },
            RuleType.Delete => new DeleteRule { Name = "删除规则" },
            RuleType.Regex => new RegexRule { Name = "正则规则" },
            RuleType.CaseConvert => new CaseConvertRule { Name = "大小写规则" },
            RuleType.DateTime => new DateTimeRule { Name = "日期时间规则" },
            RuleType.Metadata => new MetadataRule { Name = "元数据规则" },
            _ => new SequenceRule { Name = "新规则" }
        };
        rule.Order = _rules.Count;

        using var form = new RuleEditForm(rule);
        if (form.ShowDialog(this) == DialogResult.OK)
        {
            _rules.Add(form.Rule);
            RefreshRulesList();
            RefreshPreview();
        }
    }

    private void btnEditRule_Click(object sender, EventArgs e)
    {
        if (lvRules.SelectedItems.Count == 0) return;

        int index = lvRules.SelectedItems[0].Index;
        using var form = new RuleEditForm(_rules[index]);
        if (form.ShowDialog(this) == DialogResult.OK)
        {
            _rules[index] = form.Rule;
            RefreshRulesList();
            RefreshPreview();
        }
    }

    private void btnDeleteRule_Click(object sender, EventArgs e)
    {
        if (lvRules.SelectedItems.Count == 0) return;

        int index = lvRules.SelectedItems[0].Index;
        var rule = _rules[index];

        if (MessageBox.Show(this, $"确定要删除规则 \"{rule.Name}\" 吗?", "确认删除",
            MessageBoxButtons.YesNo, MessageBoxIcon.Question) == DialogResult.Yes)
        {
            _rules.RemoveAt(index);
            ReorderRules();
            RefreshRulesList();
            RefreshPreview();
        }
    }

    private void btnMoveUp_Click(object sender, EventArgs e)
    {
        if (lvRules.SelectedItems.Count == 0) return;
        int index = lvRules.SelectedItems[0].Index;
        if (index == 0) return;

        (_rules[index], _rules[index - 1]) = (_rules[index - 1], _rules[index]);
        ReorderRules();
        RefreshRulesList();
        lvRules.SelectedItems.Clear();
        lvRules.Items[index - 1].Selected = true;
        RefreshPreview();
    }

    private void btnMoveDown_Click(object sender, EventArgs e)
    {
        if (lvRules.SelectedItems.Count == 0) return;
        int index = lvRules.SelectedItems[0].Index;
        if (index >= _rules.Count - 1) return;

        (_rules[index], _rules[index + 1]) = (_rules[index + 1], _rules[index]);
        ReorderRules();
        RefreshRulesList();
        lvRules.SelectedItems.Clear();
        lvRules.Items[index + 1].Selected = true;
        RefreshPreview();
    }

    private void ReorderRules()
    {
        for (int i = 0; i < _rules.Count; i++)
        {
            _rules[i].Order = i;
        }
    }

    private void btnUndo_Click(object sender, EventArgs e)
    {
        if (!_undoRedo.CanUndo) return;
        var history = _undoRedo.Undo();
        if (history != null)
        {
            ReloadFiles();
            UpdateStatus("已撤销: " + history.Description);
        }
        UpdateUIState();
    }

    private void btnRedo_Click(object sender, EventArgs e)
    {
        if (!_undoRedo.CanRedo) return;
        var history = _undoRedo.Redo();
        if (history != null)
        {
            ReloadFiles();
            UpdateStatus("已恢复: " + history.Description);
        }
        UpdateUIState();
    }

    private void btnSaveScheme_Click(object sender, EventArgs e)
    {
        if (_rules.Count == 0)
        {
            MessageBox.Show(this, "没有可保存的规则", "提示", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }

        string? name = null;
        if (InputBox("保存方案", "请输入方案名称:", ref name) == DialogResult.OK && !string.IsNullOrWhiteSpace(name))
        {
            var scheme = new RenameScheme
            {
                Name = name.Trim(),
                Description = $"包含 {_rules.Count} 条规则",
                Rules = _rules.Select(r => r.Clone()).ToList()
            };
            _schemeManager.SaveScheme(scheme);
            UpdateStatus("方案已保存: " + scheme.Name);
        }
    }

    private void btnLoadScheme_Click(object sender, EventArgs e)
    {
        var schemes = _schemeManager.LoadAllSchemes();
        if (schemes.Count == 0)
        {
            MessageBox.Show(this, "没有已保存的方案", "提示", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }

        using var form = new Form
        {
            Text = "加载方案",
            Size = new Size(400, 350),
            StartPosition = FormStartPosition.CenterParent,
            FormBorderStyle = FormBorderStyle.FixedDialog,
            MaximizeBox = false,
            MinimizeBox = false
        };

        var listBox = new ListBox
        {
            Location = new Point(10, 10),
            Size = new Size(365, 260),
            DisplayMember = "Name"
        };
        foreach (var s in schemes) listBox.Items.Add(s);
        form.Controls.Add(listBox);

        var btnOk = new Button
        {
            Text = "加载",
            Location = new Point(220, 280),
            Size = new Size(75, 25),
            DialogResult = DialogResult.OK
        };
        form.Controls.Add(btnOk);

        var btnCancel = new Button
        {
            Text = "取消",
            Location = new Point(300, 280),
            Size = new Size(75, 25),
            DialogResult = DialogResult.Cancel
        };
        form.Controls.Add(btnCancel);

        var btnDelete = new Button
        {
            Text = "删除",
            Location = new Point(140, 280),
            Size = new Size(75, 25)
        };
        btnDelete.Click += (s, e) =>
        {
            if (listBox.SelectedItem is RenameScheme selected)
            {
                if (MessageBox.Show(form, $"确定删除方案 \"{selected.Name}\"?", "确认",
                    MessageBoxButtons.YesNo) == DialogResult.Yes)
                {
                    _schemeManager.DeleteScheme(selected);
                    listBox.Items.Remove(selected);
                }
            }
        };
        form.Controls.Add(btnDelete);

        if (form.ShowDialog(this) == DialogResult.OK && listBox.SelectedItem is RenameScheme scheme)
        {
            _rules = scheme.Rules.Select(r => r.Clone()).ToList();
            RefreshRulesList();
            RefreshPreview();
            UpdateStatus("已加载方案: " + scheme.Name);
        }
    }

    private void btnExecute_Click(object sender, EventArgs e)
    {
        int changedCount = _previewFiles.Count(f => f.IsChanged);
        int conflictCount = _previewFiles.Count(f => f.HasConflict);

        if (changedCount == 0)
        {
            MessageBox.Show(this, "没有需要重命名的文件", "提示", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }

        if (conflictCount > 0)
        {
            if (MessageBox.Show(this, $"检测到 {conflictCount} 个命名冲突，这些文件将被跳过。\n是否继续?",
                "警告", MessageBoxButtons.YesNo, MessageBoxIcon.Warning) != DialogResult.Yes)
            {
                return;
            }
        }

        string msg = $"将对 {changedCount} 个文件执行重命名操作。\n\n此操作不可直接撤销（但可通过撤销功能恢复）。\n\n是否继续?";
        if (MessageBox.Show(this, msg, "确认重命名", MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes)
        {
            return;
        }

        var result = _renameEngine.ExecuteRename(_previewFiles);

        if (result.History.Any())
        {
            var history = new RenameHistory
            {
                Description = $"重命名 {result.History.Count} 个文件",
                Items = result.History
            };
            _undoRedo.AddHistory(history);
        }

        if (result.Success)
        {
            UpdateStatus($"成功重命名 {result.History.Count} 个文件");
            ReloadFiles();
        }
        else
        {
            MessageBox.Show(this, result.ErrorMessage, "错误", MessageBoxButtons.OK, MessageBoxIcon.Error);
            if (result.History.Any())
            {
                ReloadFiles();
            }
        }

        UpdateUIState();
    }

    private void ReloadFiles()
    {
        var paths = _files.Select(f => f.OriginalPath).Where(p => File.Exists(p)).ToList();
        _files = _fileLoader.LoadFiles(paths, false);
        for (int i = 0; i < _files.Count; i++) _files[i].Index = i;
        RefreshPreview();
    }

    private void RefreshPreview()
    {
        _previewFiles = _renameEngine.ApplyRules(_files, _rules);
        RefreshFilesList();
        UpdateStats();
    }

    private void RefreshRulesList()
    {
        lvRules.BeginUpdate();
        lvRules.Items.Clear();

        var sortedRules = _ruleSortColumn == 0
            ? _rules.OrderBy(r => r.Order).ToList()
            : _ruleSortColumn == 1
                ? _ruleSortOrder == SortOrder.Ascending ? _rules.OrderBy(r => r.Enabled).ToList() : _rules.OrderByDescending(r => r.Enabled).ToList()
                : _ruleSortColumn == 2
                    ? _ruleSortOrder == SortOrder.Ascending ? _rules.OrderBy(r => r.Name).ToList() : _rules.OrderByDescending(r => r.Name).ToList()
                    : _ruleSortColumn == 3
                        ? _ruleSortOrder == SortOrder.Ascending ? _rules.OrderBy(r => r.RuleType).ToList() : _rules.OrderByDescending(r => r.RuleType).ToList()
                        : _rules.OrderBy(r => r.Order).ToList();

        foreach (var rule in sortedRules)
        {
            var item = new ListViewItem((rule.Order + 1).ToString());
            item.Checked = rule.Enabled;
            item.SubItems.Add(rule.Name);
            item.SubItems.Add(GetRuleTypeDisplayName(rule.RuleType));
            item.SubItems.Add(rule.GetDescription());
            item.Tag = rule;
            lvRules.Items.Add(item);
        }

        lvRules.EndUpdate();
        UpdateUIState();
    }

    private string GetRuleTypeDisplayName(RuleType type)
    {
        return type switch
        {
            RuleType.Sequence => "序号",
            RuleType.Replace => "替换",
            RuleType.Delete => "删除",
            RuleType.Regex => "正则",
            RuleType.CaseConvert => "大小写",
            RuleType.DateTime => "日期时间",
            RuleType.Metadata => "元数据",
            _ => "未知"
        };
    }

    private void RefreshFilesList()
    {
        lvFiles.BeginUpdate();
        lvFiles.Items.Clear();

        IEnumerable<FileItem> displayFiles = _fileSortColumn == 0
            ? _fileSortOrder == SortOrder.Ascending ? _previewFiles.OrderBy(f => f.Index) : _previewFiles.OrderByDescending(f => f.Index)
            : _fileSortColumn == 1
                ? _fileSortOrder == SortOrder.Ascending ? _previewFiles.OrderBy(f => f.OriginalName) : _previewFiles.OrderByDescending(f => f.OriginalName)
                : _fileSortColumn == 2
                    ? _fileSortOrder == SortOrder.Ascending ? _previewFiles.OrderBy(f => f.NewName) : _previewFiles.OrderByDescending(f => f.NewName)
                    : _fileSortColumn == 3
                        ? _fileSortOrder == SortOrder.Ascending ? _previewFiles.OrderBy(f => f.Size) : _previewFiles.OrderByDescending(f => f.Size)
                        : _fileSortColumn == 4
                            ? _fileSortOrder == SortOrder.Ascending ? _previewFiles.OrderBy(f => f.ModifiedTime) : _previewFiles.OrderByDescending(f => f.ModifiedTime)
                            : _previewFiles.OrderBy(f => f.Index);

        foreach (var file in displayFiles)
        {
            var item = new ListViewItem(file.Index.ToString());
            item.SubItems.Add(file.OriginalName);
            item.SubItems.Add(file.NewName);
            item.SubItems.Add(FormatSize(file.Size));
            item.SubItems.Add(file.ModifiedTime.ToString("yyyy-MM-dd HH:mm"));
            item.SubItems.Add(GetFileStatus(file));
            item.Tag = file;
            lvFiles.Items.Add(item);
        }

        lvFiles.EndUpdate();
    }

    private string FormatSize(long bytes)
    {
        string[] units = { "B", "KB", "MB", "GB", "TB" };
        double size = bytes;
        int unit = 0;
        while (size >= 1024 && unit < units.Length - 1)
        {
            size /= 1024;
            unit++;
        }
        return $"{size:0.##} {units[unit]}";
    }

    private string GetFileStatus(FileItem file)
    {
        if (file.HasConflict) return "冲突";
        if (file.IsChanged) return "变更";
        return "不变";
    }

    private void UpdateStats()
    {
        lblFileCount.Text = $"文件: {_previewFiles.Count}";
        lblChangedCount.Text = $"变更: {_previewFiles.Count(f => f.IsChanged)}";
        lblConflictCount.Text = $"冲突: {_previewFiles.Count(f => f.HasConflict)}";
    }

    private void UpdateUIState()
    {
        btnEditRule.Enabled = lvRules.SelectedItems.Count > 0;
        btnDeleteRule.Enabled = lvRules.SelectedItems.Count > 0;
        btnMoveUp.Enabled = lvRules.SelectedItems.Count > 0 && lvRules.SelectedItems[0].Index > 0;
        btnMoveDown.Enabled = lvRules.SelectedItems.Count > 0 && lvRules.SelectedItems[0].Index < _rules.Count - 1;
        btnUndo.Enabled = _undoRedo.CanUndo;
        btnRedo.Enabled = _undoRedo.CanRedo;
        btnExecute.Enabled = _previewFiles.Any(f => f.IsChanged);
    }

    private void UpdateStatus(string message)
    {
        lblStatus.Text = message;
    }

    private void lvRules_ItemCheck(object sender, ItemCheckEventArgs e)
    {
        if (lvRules.Items[e.Index].Tag is RenameRuleBase rule)
        {
            rule.Enabled = e.NewValue == CheckState.Checked;
            BeginInvoke((MethodInvoker)delegate
            {
                RefreshPreview();
            });
        }
    }

    private void lvRules_DoubleClick(object sender, EventArgs e)
    {
        btnEditRule_Click(sender, e);
    }

    private void lvRules_ColumnClick(object sender, ColumnClickEventArgs e)
    {
        if (_ruleSortColumn == e.Column)
        {
            _ruleSortOrder = _ruleSortOrder == SortOrder.Ascending ? SortOrder.Descending : SortOrder.Ascending;
        }
        else
        {
            _ruleSortColumn = e.Column;
            _ruleSortOrder = SortOrder.Ascending;
        }
        RefreshRulesList();
    }

    private void lvFiles_ColumnClick(object sender, ColumnClickEventArgs e)
    {
        if (_fileSortColumn == e.Column)
        {
            _fileSortOrder = _fileSortOrder == SortOrder.Ascending ? SortOrder.Descending : SortOrder.Ascending;
        }
        else
        {
            _fileSortColumn = e.Column;
            _fileSortOrder = SortOrder.Ascending;
        }
        RefreshFilesList();
    }

    private void lvFiles_DrawColumnHeader(object sender, DrawListViewColumnHeaderEventArgs e)
    {
        e.DrawDefault = true;
    }

    private void lvFiles_DrawItem(object sender, DrawListViewItemEventArgs e)
    {
    }

    private void lvFiles_DrawSubItem(object sender, DrawListViewSubItemEventArgs e)
    {
        if (e.Item.Tag is not FileItem file)
        {
            e.DrawDefault = true;
            return;
        }

        Color backColor = file.HasConflict ? ColorConflict : file.IsChanged ? ColorChanged : ColorUnchanged;
        Color textColor = e.ColumnIndex == 2
            ? (file.HasConflict ? ColorConflictText : file.IsChanged ? ColorNewName : SystemColors.WindowText)
            : SystemColors.WindowText;

        using var brush = new SolidBrush(backColor);
        e.Graphics.FillRectangle(brush, e.Bounds);

        var textFormat = TextFormatFlags.VerticalCenter | TextFormatFlags.Left | 
                         TextFormatFlags.SingleLine | TextFormatFlags.EndEllipsis;

        TextRenderer.DrawText(e.Graphics, e.SubItem.Text, e.Item.Font, e.Bounds, textColor, textFormat);
    }

    private void lvRules_ItemDrag(object sender, ItemDragEventArgs e)
    {
        if (e.Item is ListViewItem item && item.Tag is RenameRuleBase)
        {
            DoDragDrop(item.Index, DragDropEffects.Move);
        }
    }

    private void lvRules_DragEnter(object sender, DragEventArgs e)
    {
        e.Effect = e.Data.GetDataPresent(typeof(int)) ? DragDropEffects.Move : DragDropEffects.None;
    }

    private void lvRules_DragDrop(object sender, DragEventArgs e)
    {
        if (!e.Data.GetDataPresent(typeof(int))) return;

        int dragIndex = (int)e.Data.GetData(typeof(int))!;
        Point clientPoint = lvRules.PointToClient(new Point(e.X, e.Y));
        var hitItem = lvRules.GetItemAt(clientPoint.X, clientPoint.Y);

        if (hitItem == null || hitItem.Index == dragIndex) return;

        int dropIndex = hitItem.Index;
        var rule = _rules[dragIndex];
        _rules.RemoveAt(dragIndex);
        _rules.Insert(dropIndex, rule);

        ReorderRules();
        RefreshRulesList();
        RefreshPreview();

        if (dropIndex >= 0 && dropIndex < lvRules.Items.Count)
        {
            lvRules.SelectedItems.Clear();
            lvRules.Items[dropIndex].Selected = true;
        }
    }

    private void MainForm_DragEnter(object sender, DragEventArgs e)
    {
        e.Effect = e.Data.GetDataPresent(DataFormats.FileDrop) ? DragDropEffects.Copy : DragDropEffects.None;
    }

    private void MainForm_DragDrop(object sender, DragEventArgs e)
    {
        if (e.Data.GetDataPresent(DataFormats.FileDrop))
        {
            string[] files = (string[])e.Data.GetData(DataFormats.FileDrop)!;
            AddFiles(files);
        }
    }

    private void lvFiles_DragEnter(object sender, DragEventArgs e)
    {
        e.Effect = e.Data.GetDataPresent(DataFormats.FileDrop) ? DragDropEffects.Copy : DragDropEffects.None;
    }

    private void lvFiles_DragDrop(object sender, DragEventArgs e)
    {
        if (e.Data.GetDataPresent(DataFormats.FileDrop))
        {
            string[] files = (string[])e.Data.GetData(DataFormats.FileDrop)!;
            AddFiles(files);
        }
    }

    private void ctxRemoveFile_Click(object sender, EventArgs e)
    {
        var toRemove = new List<int>();
        foreach (ListViewItem item in lvFiles.SelectedItems)
        {
            if (item.Tag is FileItem file)
            {
                toRemove.Add(file.Index);
            }
        }

        _files = _files.Where(f => !toRemove.Contains(f.Index)).ToList();
        for (int i = 0; i < _files.Count; i++) _files[i].Index = i;
        RefreshPreview();
    }

    private void ctxClearFiles_Click(object sender, EventArgs e)
    {
        if (_files.Count == 0) return;
        if (MessageBox.Show(this, "确定清空所有文件?", "确认",
            MessageBoxButtons.YesNo, MessageBoxIcon.Question) == DialogResult.Yes)
        {
            _files.Clear();
            RefreshPreview();
            UpdateStatus("已清空文件列表");
        }
    }

    private void ctxOpenLocation_Click(object sender, EventArgs e)
    {
        if (lvFiles.SelectedItems.Count == 0) return;
        if (lvFiles.SelectedItems[0].Tag is FileItem file)
        {
            try
            {
                System.Diagnostics.Process.Start("explorer.exe", "/select,\"" + file.OriginalPath + "\"");
            }
            catch { }
        }
    }

    private void MainForm_KeyDown(object sender, KeyEventArgs e)
    {
        if (e.Control && e.KeyCode == Keys.Z && btnUndo.Enabled)
        {
            btnUndo_Click(sender, e);
        }
        else if (e.Control && e.KeyCode == Keys.Y && btnRedo.Enabled)
        {
            btnRedo_Click(sender, e);
        }
        else if (e.KeyCode == Keys.Delete)
        {
            if (lvRules.Focused) btnDeleteRule_Click(sender, e);
            else if (lvFiles.Focused) ctxRemoveFile_Click(sender, e);
        }
        else if (e.KeyCode == Keys.Enter && lvRules.Focused)
        {
            btnEditRule_Click(sender, e);
        }
        else if (e.Control && e.KeyCode == Keys.S)
        {
            btnSaveScheme_Click(sender, e);
        }
    }

    public static DialogResult InputBox(string title, string promptText, ref string value)
    {
        using var form = new Form();
        var label = new Label();
        var textBox = new TextBox();
        var buttonOk = new Button();
        var buttonCancel = new Button();

        form.Text = title;
        label.Text = promptText;
        textBox.Text = value;

        buttonOk.Text = "确定";
        buttonCancel.Text = "取消";

        buttonOk.DialogResult = DialogResult.OK;
        buttonCancel.DialogResult = DialogResult.Cancel;

        label.SetBounds(9, 20, 372, 13);
        textBox.SetBounds(12, 36, 372, 20);
        buttonOk.SetBounds(228, 72, 75, 23);
        buttonCancel.SetBounds(309, 72, 75, 23);

        label.AutoSize = true;
        form.ClientSize = new Size(396, 107);
        form.Controls.AddRange(new Control[] { label, textBox, buttonOk, buttonCancel });
        form.ClientSize = new Size(Math.Max(300, label.Right + 10), form.ClientSize.Height);
        form.FormBorderStyle = FormBorderStyle.FixedDialog;
        form.StartPosition = FormStartPosition.CenterScreen;
        form.MinimizeBox = false;
        form.MaximizeBox = false;
        form.AcceptButton = buttonOk;
        form.CancelButton = buttonCancel;

        DialogResult result = form.ShowDialog();
        value = textBox.Text;
        return result;
    }
}
