using BatchRename.Models;

namespace BatchRename.Forms;

public partial class RuleEditForm : Form
{
    public RenameRuleBase Rule { get; private set; }
    private RenameRuleBase _editingRule;

    private NumericUpDown numStart = null!;
    private NumericUpDown numStep = null!;
    private NumericUpDown numDigits = null!;
    private ComboBox cmbSeqPosition = null!;
    private NumericUpDown numInsertPos = null!;
    private TextBox txtSeparator = null!;

    private TextBox txtFindText = null!;
    private TextBox txtReplaceText = null!;
    private CheckBox chkIgnoreCase = null!;
    private CheckBox chkUseFullName = null!;

    private NumericUpDown numDelStart = null!;
    private NumericUpDown numDelLength = null!;
    private CheckBox chkFromEnd = null!;
    private TextBox txtDeleteChars = null!;

    private TextBox txtPattern = null!;
    private TextBox txtReplacement = null!;
    private CheckBox chkRegexIgnoreCase = null!;
    private CheckBox chkMultiline = null!;

    private ComboBox cmbCaseType = null!;

    private ComboBox cmbDateTimeFormat = null!;
    private TextBox txtCustomFormat = null!;
    private ComboBox cmbDtPosition = null!;
    private NumericUpDown numDtInsertPos = null!;
    private TextBox txtDtSeparator = null!;
    private CheckBox chkUseCreated = null!;

    private ComboBox cmbMetadataType = null!;
    private ComboBox cmbMetaPosition = null!;
    private NumericUpDown numMetaInsertPos = null!;
    private TextBox txtMetaSeparator = null!;
    private TextBox txtFallback = null!;

    private const int RowHeight = 40;
    private const int LabelYOffset = 5;
    private const int CtrlHeight = 28;
    private const int LabelX = 15;
    private const int CtrlStartX = 105;

    public RuleEditForm(RenameRuleBase? rule = null)
    {
        InitializeComponent();
        InitializeRuleTypes();

        if (rule != null)
        {
            _editingRule = rule.Clone();
            cmbRuleType.SelectedItem = GetRuleTypeName(rule.RuleType);
            cmbRuleType.Enabled = false;
        }
        else
        {
            _editingRule = new SequenceRule { Name = "新规则" };
            cmbRuleType.SelectedIndex = 0;
        }

        LoadCommonSettings();
        CreateSpecificPanel(_editingRule.RuleType);
        LoadSpecificSettings();
        UpdateDescription();
    }

    private string GetRuleTypeName(RuleType type)
    {
        return type switch
        {
            RuleType.Sequence => "序号",
            RuleType.Replace => "替换",
            RuleType.Delete => "删除",
            RuleType.Regex => "正则表达式",
            RuleType.CaseConvert => "大小写转换",
            RuleType.DateTime => "日期时间",
            RuleType.Metadata => "元数据",
            _ => "未知"
        };
    }

    private void InitializeRuleTypes()
    {
        cmbRuleType.Items.AddRange(new string[]
        {
            "序号",
            "替换",
            "删除",
            "正则表达式",
            "大小写转换",
            "日期时间",
            "元数据"
        });
    }

    private void LoadCommonSettings()
    {
        txtRuleName.Text = _editingRule.Name;
        chkEnabled.Checked = _editingRule.Enabled;
        chkApplyToExt.Checked = _editingRule.ApplyToExtension;
        numOrder.Value = _editingRule.Order;
    }

    private void SaveCommonSettings()
    {
        _editingRule.Name = txtRuleName.Text.Trim();
        _editingRule.Enabled = chkEnabled.Checked;
        _editingRule.ApplyToExtension = chkApplyToExt.Checked;
        _editingRule.Order = (int)numOrder.Value;
    }

    private void cmbRuleType_SelectedIndexChanged(object sender, EventArgs e)
    {
        if (cmbRuleType.SelectedIndex < 0) return;

        RuleType newType = (RuleType)cmbRuleType.SelectedIndex;
        if (_editingRule.RuleType != newType)
        {
            _editingRule = CreateRuleByType(newType);
            _editingRule.Name = string.IsNullOrEmpty(txtRuleName.Text) ? GetRuleTypeName(newType) + "规则" : txtRuleName.Text;
            LoadCommonSettings();
        }

        CreateSpecificPanel(newType);
        LoadSpecificSettings();
        UpdateDescription();
    }

    private RenameRuleBase CreateRuleByType(RuleType type)
    {
        return type switch
        {
            RuleType.Sequence => new SequenceRule(),
            RuleType.Replace => new ReplaceRule(),
            RuleType.Delete => new DeleteRule(),
            RuleType.Regex => new RegexRule(),
            RuleType.CaseConvert => new CaseConvertRule(),
            RuleType.DateTime => new DateTimeRule(),
            RuleType.Metadata => new MetadataRule(),
            _ => new SequenceRule()
        };
    }

    private void CreateSpecificPanel(RuleType type)
    {
        pnlContent.Controls.Clear();

        switch (type)
        {
            case RuleType.Sequence: CreateSequencePanel(); break;
            case RuleType.Replace: CreateReplacePanel(); break;
            case RuleType.Delete: CreateDeletePanel(); break;
            case RuleType.Regex: CreateRegexPanel(); break;
            case RuleType.CaseConvert: CreateCaseConvertPanel(); break;
            case RuleType.DateTime: CreateDateTimePanel(); break;
            case RuleType.Metadata: CreateMetadataPanel(); break;
        }
    }

    private Label MakeLabel(string text, int x, int y)
    {
        return new Label
        {
            Text = text,
            Location = new Point(x, y + LabelYOffset),
            AutoSize = true
        };
    }

    private void CreateSequencePanel()
    {
        int y = 15;

        pnlContent.Controls.Add(MakeLabel("起始值:", LabelX, y));
        numStart = new NumericUpDown
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(90, CtrlHeight),
            Minimum = -99999, Maximum = 99999, Value = 1
        };
        pnlContent.Controls.Add(numStart);

        pnlContent.Controls.Add(MakeLabel("步进:", 215, y));
        numStep = new NumericUpDown
        {
            Location = new Point(255, y),
            Size = new Size(90, CtrlHeight),
            Minimum = 1, Maximum = 9999, Value = 1
        };
        pnlContent.Controls.Add(numStep);

        pnlContent.Controls.Add(MakeLabel("位数:", 365, y));
        numDigits = new NumericUpDown
        {
            Location = new Point(405, y),
            Size = new Size(70, CtrlHeight),
            Minimum = 1, Maximum = 10, Value = 3
        };
        pnlContent.Controls.Add(numDigits);

        y += RowHeight;
        pnlContent.Controls.Add(MakeLabel("位置:", LabelX, y));
        cmbSeqPosition = new ComboBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(120, CtrlHeight),
            DropDownStyle = ComboBoxStyle.DropDownList,
            ItemHeight = 18
        };
        cmbSeqPosition.Items.AddRange(new string[] { "前缀", "后缀", "插入" });
        cmbSeqPosition.SelectedIndex = 0;
        cmbSeqPosition.SelectedIndexChanged += (s, e) => { numInsertPos.Enabled = cmbSeqPosition.SelectedIndex == 2; };
        pnlContent.Controls.Add(cmbSeqPosition);

        pnlContent.Controls.Add(MakeLabel("插入位置:", 245, y));
        numInsertPos = new NumericUpDown
        {
            Location = new Point(330, y),
            Size = new Size(70, CtrlHeight),
            Minimum = 0, Maximum = 999, Enabled = false
        };
        pnlContent.Controls.Add(numInsertPos);

        y += RowHeight;
        pnlContent.Controls.Add(MakeLabel("分隔符:", LabelX, y));
        txtSeparator = new TextBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(120, CtrlHeight),
            Text = "_"
        };
        pnlContent.Controls.Add(txtSeparator);
    }

    private void CreateReplacePanel()
    {
        int y = 15;

        pnlContent.Controls.Add(MakeLabel("查找:", LabelX, y));
        txtFindText = new TextBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(360, CtrlHeight)
        };
        txtFindText.TextChanged += (s, e) => UpdateDescription();
        pnlContent.Controls.Add(txtFindText);

        y += RowHeight;
        pnlContent.Controls.Add(MakeLabel("替换为:", LabelX, y));
        txtReplaceText = new TextBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(360, CtrlHeight)
        };
        txtReplaceText.TextChanged += (s, e) => UpdateDescription();
        pnlContent.Controls.Add(txtReplaceText);

        y += RowHeight;
        chkIgnoreCase = new CheckBox
        {
            Text = "忽略大小写",
            Location = new Point(LabelX, y),
            Size = new Size(110, CtrlHeight)
        };
        chkIgnoreCase.CheckedChanged += (s, e) => UpdateDescription();
        pnlContent.Controls.Add(chkIgnoreCase);

        chkUseFullName = new CheckBox
        {
            Text = "应用于完整文件名(含扩展名)",
            Location = new Point(140, y),
            Size = new Size(260, CtrlHeight)
        };
        pnlContent.Controls.Add(chkUseFullName);
    }

    private void CreateDeletePanel()
    {
        int y = 15;

        pnlContent.Controls.Add(MakeLabel("起始位置:", LabelX, y));
        numDelStart = new NumericUpDown
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(90, CtrlHeight),
            Minimum = 0, Maximum = 999
        };
        pnlContent.Controls.Add(numDelStart);

        pnlContent.Controls.Add(MakeLabel("长度:", 215, y));
        numDelLength = new NumericUpDown
        {
            Location = new Point(255, y),
            Size = new Size(90, CtrlHeight),
            Minimum = 1, Maximum = 999, Value = 1
        };
        pnlContent.Controls.Add(numDelLength);

        chkFromEnd = new CheckBox
        {
            Text = "从末尾计算",
            Location = new Point(365, y),
            Size = new Size(120, CtrlHeight)
        };
        pnlContent.Controls.Add(chkFromEnd);

        y += RowHeight;
        pnlContent.Controls.Add(MakeLabel("删除字符:", LabelX, y));
        txtDeleteChars = new TextBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(360, CtrlHeight)
        };
        txtDeleteChars.TextChanged += (s, e) =>
        {
            numDelStart.Enabled = string.IsNullOrEmpty(txtDeleteChars.Text);
            numDelLength.Enabled = string.IsNullOrEmpty(txtDeleteChars.Text);
            chkFromEnd.Enabled = string.IsNullOrEmpty(txtDeleteChars.Text);
            UpdateDescription();
        };
        pnlContent.Controls.Add(txtDeleteChars);
    }

    private void CreateRegexPanel()
    {
        int y = 15;

        pnlContent.Controls.Add(MakeLabel("模式:", LabelX, y));
        txtPattern = new TextBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(360, CtrlHeight)
        };
        txtPattern.TextChanged += (s, e) => UpdateDescription();
        pnlContent.Controls.Add(txtPattern);

        y += RowHeight;
        pnlContent.Controls.Add(MakeLabel("替换为:", LabelX, y));
        txtReplacement = new TextBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(360, CtrlHeight)
        };
        txtReplacement.TextChanged += (s, e) => UpdateDescription();
        pnlContent.Controls.Add(txtReplacement);

        y += RowHeight;
        chkRegexIgnoreCase = new CheckBox
        {
            Text = "忽略大小写",
            Location = new Point(LabelX, y),
            Size = new Size(110, CtrlHeight)
        };
        chkRegexIgnoreCase.CheckedChanged += (s, e) => UpdateDescription();
        pnlContent.Controls.Add(chkRegexIgnoreCase);

        chkMultiline = new CheckBox
        {
            Text = "多行模式",
            Location = new Point(140, y),
            Size = new Size(110, CtrlHeight)
        };
        pnlContent.Controls.Add(chkMultiline);
    }

    private void CreateCaseConvertPanel()
    {
        int y = 15;

        pnlContent.Controls.Add(MakeLabel("转换类型:", LabelX, y));
        cmbCaseType = new ComboBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(240, CtrlHeight),
            DropDownStyle = ComboBoxStyle.DropDownList,
            ItemHeight = 18
        };
        cmbCaseType.Items.AddRange(new string[] { "全部大写", "全部小写", "每个单词首字母大写", "首字母大写", "大小写翻转" });
        cmbCaseType.SelectedIndex = 1;
        cmbCaseType.SelectedIndexChanged += (s, e) => UpdateDescription();
        pnlContent.Controls.Add(cmbCaseType);
    }

    private void CreateDateTimePanel()
    {
        int y = 15;

        pnlContent.Controls.Add(MakeLabel("格式:", LabelX, y));
        cmbDateTimeFormat = new ComboBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(200, CtrlHeight),
            DropDownStyle = ComboBoxStyle.DropDownList,
            ItemHeight = 18
        };
        cmbDateTimeFormat.Items.AddRange(new string[] { "自定义", "yyyyMMdd", "yyyy_MM_dd", "yyyyMMddHHmmss", "FileTime" });
        cmbDateTimeFormat.SelectedIndex = 1;
        cmbDateTimeFormat.SelectedIndexChanged += (s, e) =>
        {
            txtCustomFormat.Enabled = cmbDateTimeFormat.SelectedIndex == 0;
            UpdateDescription();
        };
        pnlContent.Controls.Add(cmbDateTimeFormat);

        pnlContent.Controls.Add(MakeLabel("自定义:", 320, y));
        txtCustomFormat = new TextBox
        {
            Location = new Point(380, y),
            Size = new Size(90, CtrlHeight),
            Enabled = false,
            Text = "yyyyMMdd"
        };
        pnlContent.Controls.Add(txtCustomFormat);

        y += RowHeight;
        pnlContent.Controls.Add(MakeLabel("位置:", LabelX, y));
        cmbDtPosition = new ComboBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(120, CtrlHeight),
            DropDownStyle = ComboBoxStyle.DropDownList,
            ItemHeight = 18
        };
        cmbDtPosition.Items.AddRange(new string[] { "前缀", "后缀", "插入" });
        cmbDtPosition.SelectedIndex = 0;
        cmbDtPosition.SelectedIndexChanged += (s, e) => { numDtInsertPos.Enabled = cmbDtPosition.SelectedIndex == 2; };
        pnlContent.Controls.Add(cmbDtPosition);

        pnlContent.Controls.Add(MakeLabel("插入位置:", 245, y));
        numDtInsertPos = new NumericUpDown
        {
            Location = new Point(330, y),
            Size = new Size(70, CtrlHeight),
            Minimum = 0, Maximum = 999, Enabled = false
        };
        pnlContent.Controls.Add(numDtInsertPos);

        y += RowHeight;
        pnlContent.Controls.Add(MakeLabel("分隔符:", LabelX, y));
        txtDtSeparator = new TextBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(120, CtrlHeight),
            Text = "_"
        };
        pnlContent.Controls.Add(txtDtSeparator);

        chkUseCreated = new CheckBox
        {
            Text = "使用创建时间(否则使用修改时间)",
            Location = new Point(245, y),
            Size = new Size(240, CtrlHeight)
        };
        pnlContent.Controls.Add(chkUseCreated);
    }

    private void CreateMetadataPanel()
    {
        int y = 15;

        pnlContent.Controls.Add(MakeLabel("元数据类型:", LabelX, y));
        cmbMetadataType = new ComboBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(340, CtrlHeight),
            DropDownStyle = ComboBoxStyle.DropDownList,
            ItemHeight = 18
        };
        cmbMetadataType.Items.AddRange(new string[]
        {
            "EXIF: 拍摄日期",
            "EXIF: 相机型号",
            "EXIF: 镜头",
            "MP3: 标题",
            "MP3: 艺术家",
            "MP3: 专辑",
            "MP3: 年份",
            "MP3: 音轨",
            "MP3: 流派"
        });
        cmbMetadataType.SelectedIndex = 0;
        cmbMetadataType.SelectedIndexChanged += (s, e) => UpdateDescription();
        pnlContent.Controls.Add(cmbMetadataType);

        y += RowHeight;
        pnlContent.Controls.Add(MakeLabel("位置:", LabelX, y));
        cmbMetaPosition = new ComboBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(120, CtrlHeight),
            DropDownStyle = ComboBoxStyle.DropDownList,
            ItemHeight = 18
        };
        cmbMetaPosition.Items.AddRange(new string[] { "前缀", "后缀", "插入" });
        cmbMetaPosition.SelectedIndex = 0;
        cmbMetaPosition.SelectedIndexChanged += (s, e) => { numMetaInsertPos.Enabled = cmbMetaPosition.SelectedIndex == 2; };
        pnlContent.Controls.Add(cmbMetaPosition);

        pnlContent.Controls.Add(MakeLabel("插入位置:", 245, y));
        numMetaInsertPos = new NumericUpDown
        {
            Location = new Point(330, y),
            Size = new Size(70, CtrlHeight),
            Minimum = 0, Maximum = 999, Enabled = false
        };
        pnlContent.Controls.Add(numMetaInsertPos);

        y += RowHeight;
        pnlContent.Controls.Add(MakeLabel("分隔符:", LabelX, y));
        txtMetaSeparator = new TextBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(120, CtrlHeight),
            Text = "_"
        };
        pnlContent.Controls.Add(txtMetaSeparator);

        y += RowHeight;
        pnlContent.Controls.Add(MakeLabel("默认值:", LabelX, y));
        txtFallback = new TextBox
        {
            Location = new Point(CtrlStartX, y),
            Size = new Size(340, CtrlHeight),
            Text = "Unknown"
        };
        pnlContent.Controls.Add(txtFallback);
    }

    private void LoadSpecificSettings()
    {
        switch (_editingRule.RuleType)
        {
            case RuleType.Sequence:
                var seqRule = (SequenceRule)_editingRule;
                numStart.Value = seqRule.Start;
                numStep.Value = seqRule.Step;
                numDigits.Value = seqRule.Digits;
                cmbSeqPosition.SelectedIndex = (int)seqRule.Position;
                numInsertPos.Value = seqRule.InsertPosition;
                txtSeparator.Text = seqRule.Separator;
                break;
            case RuleType.Replace:
                var repRule = (ReplaceRule)_editingRule;
                txtFindText.Text = repRule.FindText;
                txtReplaceText.Text = repRule.ReplaceText;
                chkIgnoreCase.Checked = repRule.IgnoreCase;
                chkUseFullName.Checked = repRule.UseFullName;
                break;
            case RuleType.Delete:
                var delRule = (DeleteRule)_editingRule;
                numDelStart.Value = delRule.StartPos;
                numDelLength.Value = delRule.Length;
                chkFromEnd.Checked = delRule.FromEnd;
                txtDeleteChars.Text = delRule.DeleteChars;
                break;
            case RuleType.Regex:
                var regexRule = (RegexRule)_editingRule;
                txtPattern.Text = regexRule.Pattern;
                txtReplacement.Text = regexRule.Replacement;
                chkRegexIgnoreCase.Checked = regexRule.IgnoreCase;
                chkMultiline.Checked = regexRule.Multiline;
                break;
            case RuleType.CaseConvert:
                var caseRule = (CaseConvertRule)_editingRule;
                cmbCaseType.SelectedIndex = (int)caseRule.CaseType;
                break;
            case RuleType.DateTime:
                var dtRule = (DateTimeRule)_editingRule;
                cmbDateTimeFormat.SelectedIndex = (int)dtRule.Format;
                txtCustomFormat.Text = dtRule.CustomFormat;
                cmbDtPosition.SelectedIndex = (int)dtRule.Position;
                numDtInsertPos.Value = dtRule.InsertPosition;
                txtDtSeparator.Text = dtRule.Separator;
                chkUseCreated.Checked = dtRule.UseCreatedTime;
                break;
            case RuleType.Metadata:
                var metaRule = (MetadataRule)_editingRule;
                cmbMetadataType.SelectedIndex = (int)metaRule.MetadataType;
                cmbMetaPosition.SelectedIndex = (int)metaRule.Position;
                numMetaInsertPos.Value = metaRule.InsertPosition;
                txtMetaSeparator.Text = metaRule.Separator;
                txtFallback.Text = metaRule.FallbackValue;
                break;
        }
    }

    private void SaveSpecificSettings()
    {
        switch (_editingRule.RuleType)
        {
            case RuleType.Sequence:
                var seqRule = (SequenceRule)_editingRule;
                seqRule.Start = (int)numStart.Value;
                seqRule.Step = (int)numStep.Value;
                seqRule.Digits = (int)numDigits.Value;
                seqRule.Position = (Models.SequencePosition)cmbSeqPosition.SelectedIndex;
                seqRule.InsertPosition = (int)numInsertPos.Value;
                seqRule.Separator = txtSeparator.Text;
                break;
            case RuleType.Replace:
                var repRule = (ReplaceRule)_editingRule;
                repRule.FindText = txtFindText.Text;
                repRule.ReplaceText = txtReplaceText.Text;
                repRule.IgnoreCase = chkIgnoreCase.Checked;
                repRule.UseFullName = chkUseFullName.Checked;
                break;
            case RuleType.Delete:
                var delRule = (DeleteRule)_editingRule;
                delRule.StartPos = (int)numDelStart.Value;
                delRule.Length = (int)numDelLength.Value;
                delRule.FromEnd = chkFromEnd.Checked;
                delRule.DeleteChars = txtDeleteChars.Text;
                break;
            case RuleType.Regex:
                var regexRule = (RegexRule)_editingRule;
                regexRule.Pattern = txtPattern.Text;
                regexRule.Replacement = txtReplacement.Text;
                regexRule.IgnoreCase = chkRegexIgnoreCase.Checked;
                regexRule.Multiline = chkMultiline.Checked;
                break;
            case RuleType.CaseConvert:
                var caseRule = (CaseConvertRule)_editingRule;
                caseRule.CaseType = (CaseType)cmbCaseType.SelectedIndex;
                break;
            case RuleType.DateTime:
                var dtRule = (DateTimeRule)_editingRule;
                dtRule.Format = (DateTimeFormat)cmbDateTimeFormat.SelectedIndex;
                dtRule.CustomFormat = txtCustomFormat.Text;
                dtRule.Position = (Models.SequencePosition)cmbDtPosition.SelectedIndex;
                dtRule.InsertPosition = (int)numDtInsertPos.Value;
                dtRule.Separator = txtDtSeparator.Text;
                dtRule.UseCreatedTime = chkUseCreated.Checked;
                break;
            case RuleType.Metadata:
                var metaRule = (MetadataRule)_editingRule;
                metaRule.MetadataType = (MetadataType)cmbMetadataType.SelectedIndex;
                metaRule.Position = (Models.SequencePosition)cmbMetaPosition.SelectedIndex;
                metaRule.InsertPosition = (int)numMetaInsertPos.Value;
                metaRule.Separator = txtMetaSeparator.Text;
                metaRule.FallbackValue = txtFallback.Text;
                break;
        }
    }

    private void UpdateDescription()
    {
        SaveCommonSettings();
        SaveSpecificSettings();
        lblDescription.Text = "预览: " + _editingRule.GetDescription();
    }

    private void btnOk_Click(object sender, EventArgs e)
    {
        if (string.IsNullOrWhiteSpace(txtRuleName.Text))
        {
            MessageBox.Show("请输入规则名称", "提示", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }

        SaveCommonSettings();
        SaveSpecificSettings();

        if (string.IsNullOrEmpty(_editingRule.Name))
        {
            _editingRule.Name = GetRuleTypeName(_editingRule.RuleType) + "规则";
        }

        Rule = _editingRule;
        DialogResult = DialogResult.OK;
        Close();
    }
}
