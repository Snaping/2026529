namespace BatchRename.Forms;

partial class MainForm
{
    private System.ComponentModel.IContainer components = null;
    private System.Windows.Forms.ToolStrip toolStrip;
    private System.Windows.Forms.ToolStripButton btnAddFiles;
    private System.Windows.Forms.ToolStripButton btnAddFolder;
    private System.Windows.Forms.ToolStripSeparator toolStripSeparator1;
    private System.Windows.Forms.ToolStripButton btnEditRule;
    private System.Windows.Forms.ToolStripButton btnDeleteRule;
    private System.Windows.Forms.ToolStripButton btnMoveUp;
    private System.Windows.Forms.ToolStripButton btnMoveDown;
    private System.Windows.Forms.ToolStripSeparator toolStripSeparator2;
    private System.Windows.Forms.ToolStripButton btnUndo;
    private System.Windows.Forms.ToolStripButton btnRedo;
    private System.Windows.Forms.ToolStripSeparator toolStripSeparator3;
    private System.Windows.Forms.ToolStripButton btnSaveScheme;
    private System.Windows.Forms.ToolStripButton btnLoadScheme;
    private System.Windows.Forms.ToolStripSeparator toolStripSeparator4;
    private System.Windows.Forms.ToolStripButton btnExecute;
    private System.Windows.Forms.ToolStripDropDownButton btnAddRuleDropDown;
    private System.Windows.Forms.SplitContainer splitMain;
    private System.Windows.Forms.SplitContainer splitLeft;
    private System.Windows.Forms.GroupBox grpRules;
    private System.Windows.Forms.ListView lvRules;
    private System.Windows.Forms.ColumnHeader chRuleOrder;
    private System.Windows.Forms.ColumnHeader chRuleEnabled;
    private System.Windows.Forms.ColumnHeader chRuleName;
    private System.Windows.Forms.ColumnHeader chRuleType;
    private System.Windows.Forms.ColumnHeader chRuleDesc;
    private System.Windows.Forms.GroupBox grpFiles;
    private System.Windows.Forms.ListView lvFiles;
    private System.Windows.Forms.ColumnHeader chFileIndex;
    private System.Windows.Forms.ColumnHeader chFileOriginal;
    private System.Windows.Forms.ColumnHeader chFileNew;
    private System.Windows.Forms.ColumnHeader chFileSize;
    private System.Windows.Forms.ColumnHeader chFileModified;
    private System.Windows.Forms.ColumnHeader chFileStatus;
    private System.Windows.Forms.StatusStrip statusStrip;
    private System.Windows.Forms.ToolStripStatusLabel lblStatus;
    private System.Windows.Forms.ToolStripStatusLabel lblFileCount;
    private System.Windows.Forms.ToolStripStatusLabel lblChangedCount;
    private System.Windows.Forms.ToolStripStatusLabel lblConflictCount;
    private System.Windows.Forms.ContextMenuStrip ctxRules;
    private System.Windows.Forms.ToolStripMenuItem ctxAddRule;
    private System.Windows.Forms.ToolStripMenuItem ctxEditRule;
    private System.Windows.Forms.ToolStripMenuItem ctxDeleteRule;
    private System.Windows.Forms.ToolStripSeparator ctxSep1;
    private System.Windows.Forms.ToolStripMenuItem ctxMoveUp;
    private System.Windows.Forms.ToolStripMenuItem ctxMoveDown;
    private System.Windows.Forms.ContextMenuStrip ctxFiles;
    private System.Windows.Forms.ToolStripMenuItem ctxRemoveFile;
    private System.Windows.Forms.ToolStripMenuItem ctxClearFiles;
    private System.Windows.Forms.ToolStripSeparator ctxSep2;
    private System.Windows.Forms.ToolStripMenuItem ctxOpenLocation;
    private System.Windows.Forms.OpenFileDialog openFileDialog;
    private System.Windows.Forms.FolderBrowserDialog folderBrowserDialog;
    private System.Windows.Forms.SaveFileDialog saveFileDialog;
    private System.Windows.Forms.OpenFileDialog openSchemeDialog;

    protected override void Dispose(bool disposing)
    {
        if (disposing && (components != null))
        {
            components.Dispose();
        }
        base.Dispose(disposing);
    }

    private void InitializeComponent()
    {
        this.components = new System.ComponentModel.Container();
        this.toolStrip = new System.Windows.Forms.ToolStrip();
        this.btnAddFiles = new System.Windows.Forms.ToolStripButton();
        this.btnAddFolder = new System.Windows.Forms.ToolStripButton();
        this.toolStripSeparator1 = new System.Windows.Forms.ToolStripSeparator();
        this.btnAddRuleDropDown = new System.Windows.Forms.ToolStripDropDownButton();
        this.btnEditRule = new System.Windows.Forms.ToolStripButton();
        this.btnDeleteRule = new System.Windows.Forms.ToolStripButton();
        this.btnMoveUp = new System.Windows.Forms.ToolStripButton();
        this.btnMoveDown = new System.Windows.Forms.ToolStripButton();
        this.toolStripSeparator2 = new System.Windows.Forms.ToolStripSeparator();
        this.btnUndo = new System.Windows.Forms.ToolStripButton();
        this.btnRedo = new System.Windows.Forms.ToolStripButton();
        this.toolStripSeparator3 = new System.Windows.Forms.ToolStripSeparator();
        this.btnSaveScheme = new System.Windows.Forms.ToolStripButton();
        this.btnLoadScheme = new System.Windows.Forms.ToolStripButton();
        this.toolStripSeparator4 = new System.Windows.Forms.ToolStripSeparator();
        this.btnExecute = new System.Windows.Forms.ToolStripButton();
        this.splitMain = new System.Windows.Forms.SplitContainer();
        this.splitLeft = new System.Windows.Forms.SplitContainer();
        this.grpRules = new System.Windows.Forms.GroupBox();
        this.lvRules = new System.Windows.Forms.ListView();
        this.chRuleOrder = new System.Windows.Forms.ColumnHeader();
        this.chRuleEnabled = new System.Windows.Forms.ColumnHeader();
        this.chRuleName = new System.Windows.Forms.ColumnHeader();
        this.chRuleType = new System.Windows.Forms.ColumnHeader();
        this.chRuleDesc = new System.Windows.Forms.ColumnHeader();
        this.grpFiles = new System.Windows.Forms.GroupBox();
        this.lvFiles = new System.Windows.Forms.ListView();
        this.chFileIndex = new System.Windows.Forms.ColumnHeader();
        this.chFileOriginal = new System.Windows.Forms.ColumnHeader();
        this.chFileNew = new System.Windows.Forms.ColumnHeader();
        this.chFileSize = new System.Windows.Forms.ColumnHeader();
        this.chFileModified = new System.Windows.Forms.ColumnHeader();
        this.chFileStatus = new System.Windows.Forms.ColumnHeader();
        this.statusStrip = new System.Windows.Forms.StatusStrip();
        this.lblStatus = new System.Windows.Forms.ToolStripStatusLabel();
        this.lblFileCount = new System.Windows.Forms.ToolStripStatusLabel();
        this.lblChangedCount = new System.Windows.Forms.ToolStripStatusLabel();
        this.lblConflictCount = new System.Windows.Forms.ToolStripStatusLabel();
        this.ctxRules = new System.Windows.Forms.ContextMenuStrip(this.components);
        this.ctxAddRule = new System.Windows.Forms.ToolStripMenuItem();
        this.ctxEditRule = new System.Windows.Forms.ToolStripMenuItem();
        this.ctxDeleteRule = new System.Windows.Forms.ToolStripMenuItem();
        this.ctxSep1 = new System.Windows.Forms.ToolStripSeparator();
        this.ctxMoveUp = new System.Windows.Forms.ToolStripMenuItem();
        this.ctxMoveDown = new System.Windows.Forms.ToolStripMenuItem();
        this.ctxFiles = new System.Windows.Forms.ContextMenuStrip(this.components);
        this.ctxRemoveFile = new System.Windows.Forms.ToolStripMenuItem();
        this.ctxClearFiles = new System.Windows.Forms.ToolStripMenuItem();
        this.ctxSep2 = new System.Windows.Forms.ToolStripSeparator();
        this.ctxOpenLocation = new System.Windows.Forms.ToolStripMenuItem();
        this.openFileDialog = new System.Windows.Forms.OpenFileDialog();
        this.folderBrowserDialog = new System.Windows.Forms.FolderBrowserDialog();
        this.saveFileDialog = new System.Windows.Forms.SaveFileDialog();
        this.openSchemeDialog = new System.Windows.Forms.OpenFileDialog();
        this.toolStrip.SuspendLayout();
        ((System.ComponentModel.ISupportInitialize)(this.splitMain)).BeginInit();
        this.splitMain.Panel1.SuspendLayout();
        this.splitMain.Panel2.SuspendLayout();
        this.splitMain.SuspendLayout();
        ((System.ComponentModel.ISupportInitialize)(this.splitLeft)).BeginInit();
        this.splitLeft.Panel1.SuspendLayout();
        this.splitLeft.Panel2.SuspendLayout();
        this.splitLeft.SuspendLayout();
        this.grpRules.SuspendLayout();
        this.grpFiles.SuspendLayout();
        this.statusStrip.SuspendLayout();
        this.ctxRules.SuspendLayout();
        this.ctxFiles.SuspendLayout();
        this.SuspendLayout();
        this.toolStrip.GripStyle = System.Windows.Forms.ToolStripGripStyle.Hidden;
        this.toolStrip.Items.AddRange(new System.Windows.Forms.ToolStripItem[] {
            this.btnAddFiles,
            this.btnAddFolder,
            this.toolStripSeparator1,
            this.btnAddRuleDropDown,
            this.btnEditRule,
            this.btnDeleteRule,
            this.btnMoveUp,
            this.btnMoveDown,
            this.toolStripSeparator2,
            this.btnUndo,
            this.btnRedo,
            this.toolStripSeparator3,
            this.btnSaveScheme,
            this.btnLoadScheme,
            this.toolStripSeparator4,
            this.btnExecute});
        this.toolStrip.Location = new System.Drawing.Point(0, 0);
        this.toolStrip.Name = "toolStrip";
        this.toolStrip.Size = new System.Drawing.Size(1200, 27);
        this.toolStrip.TabIndex = 0;
        this.btnAddFiles.ImageTransparentColor = System.Drawing.Color.Magenta;
        this.btnAddFiles.Name = "btnAddFiles";
        this.btnAddFiles.Size = new System.Drawing.Size(68, 24);
        this.btnAddFiles.Text = "添加文件";
        this.btnAddFiles.Click += new System.EventHandler(this.btnAddFiles_Click);
        this.btnAddFolder.ImageTransparentColor = System.Drawing.Color.Magenta;
        this.btnAddFolder.Name = "btnAddFolder";
        this.btnAddFolder.Size = new System.Drawing.Size(80, 24);
        this.btnAddFolder.Text = "添加文件夹";
        this.btnAddFolder.Click += new System.EventHandler(this.btnAddFolder_Click);
        this.toolStripSeparator1.Name = "toolStripSeparator1";
        this.toolStripSeparator1.Size = new System.Drawing.Size(6, 27);
        this.btnAddRuleDropDown.DisplayStyle = System.Windows.Forms.ToolStripItemDisplayStyle.Text;
        this.btnAddRuleDropDown.Name = "btnAddRuleDropDown";
        this.btnAddRuleDropDown.Size = new System.Drawing.Size(63, 24);
        this.btnAddRuleDropDown.Text = "添加规则";
        this.btnEditRule.ImageTransparentColor = System.Drawing.Color.Magenta;
        this.btnEditRule.Name = "btnEditRule";
        this.btnEditRule.Size = new System.Drawing.Size(56, 24);
        this.btnEditRule.Text = "编辑规则";
        this.btnEditRule.Click += new System.EventHandler(this.btnEditRule_Click);
        this.btnDeleteRule.ImageTransparentColor = System.Drawing.Color.Magenta;
        this.btnDeleteRule.Name = "btnDeleteRule";
        this.btnDeleteRule.Size = new System.Drawing.Size(56, 24);
        this.btnDeleteRule.Text = "删除规则";
        this.btnDeleteRule.Click += new System.EventHandler(this.btnDeleteRule_Click);
        this.btnMoveUp.ImageTransparentColor = System.Drawing.Color.Magenta;
        this.btnMoveUp.Name = "btnMoveUp";
        this.btnMoveUp.Size = new System.Drawing.Size(44, 24);
        this.btnMoveUp.Text = "上移";
        this.btnMoveUp.Click += new System.EventHandler(this.btnMoveUp_Click);
        this.btnMoveDown.ImageTransparentColor = System.Drawing.Color.Magenta;
        this.btnMoveDown.Name = "btnMoveDown";
        this.btnMoveDown.Size = new System.Drawing.Size(44, 24);
        this.btnMoveDown.Text = "下移";
        this.btnMoveDown.Click += new System.EventHandler(this.btnMoveDown_Click);
        this.toolStripSeparator2.Name = "toolStripSeparator2";
        this.toolStripSeparator2.Size = new System.Drawing.Size(6, 27);
        this.btnUndo.ImageTransparentColor = System.Drawing.Color.Magenta;
        this.btnUndo.Name = "btnUndo";
        this.btnUndo.Size = new System.Drawing.Size(44, 24);
        this.btnUndo.Text = "撤销";
        this.btnUndo.Enabled = false;
        this.btnUndo.Click += new System.EventHandler(this.btnUndo_Click);
        this.btnRedo.ImageTransparentColor = System.Drawing.Color.Magenta;
        this.btnRedo.Name = "btnRedo";
        this.btnRedo.Size = new System.Drawing.Size(44, 24);
        this.btnRedo.Text = "恢复";
        this.btnRedo.Enabled = false;
        this.btnRedo.Click += new System.EventHandler(this.btnRedo_Click);
        this.toolStripSeparator3.Name = "toolStripSeparator3";
        this.toolStripSeparator3.Size = new System.Drawing.Size(6, 27);
        this.btnSaveScheme.ImageTransparentColor = System.Drawing.Color.Magenta;
        this.btnSaveScheme.Name = "btnSaveScheme";
        this.btnSaveScheme.Size = new System.Drawing.Size(68, 24);
        this.btnSaveScheme.Text = "保存方案";
        this.btnSaveScheme.Click += new System.EventHandler(this.btnSaveScheme_Click);
        this.btnLoadScheme.ImageTransparentColor = System.Drawing.Color.Magenta;
        this.btnLoadScheme.Name = "btnLoadScheme";
        this.btnLoadScheme.Size = new System.Drawing.Size(68, 24);
        this.btnLoadScheme.Text = "加载方案";
        this.btnLoadScheme.Click += new System.EventHandler(this.btnLoadScheme_Click);
        this.toolStripSeparator4.Name = "toolStripSeparator4";
        this.toolStripSeparator4.Size = new System.Drawing.Size(6, 27);
        this.btnExecute.ImageTransparentColor = System.Drawing.Color.Magenta;
        this.btnExecute.Name = "btnExecute";
        this.btnExecute.Size = new System.Drawing.Size(80, 24);
        this.btnExecute.Text = "执行重命名";
        this.btnExecute.Click += new System.EventHandler(this.btnExecute_Click);
        this.splitMain.Dock = System.Windows.Forms.DockStyle.Fill;
        this.splitMain.Location = new System.Drawing.Point(0, 27);
        this.splitMain.Name = "splitMain";
        this.splitMain.Orientation = System.Windows.Forms.Orientation.Horizontal;
        this.splitMain.Panel1.Controls.Add(this.splitLeft);
        this.splitMain.Panel2.Controls.Add(this.grpFiles);
        this.splitMain.Size = new System.Drawing.Size(1200, 673);
        this.splitMain.SplitterDistance = 200;
        this.splitMain.TabIndex = 1;
        this.splitLeft.Dock = System.Windows.Forms.DockStyle.Fill;
        this.splitLeft.Location = new System.Drawing.Point(0, 0);
        this.splitLeft.Name = "splitLeft";
        this.splitLeft.Panel1.Controls.Add(this.grpRules);
        this.splitLeft.Panel2.Controls.Add(this.grpFiles);
        this.splitLeft.Size = new System.Drawing.Size(1200, 200);
        this.splitLeft.SplitterDistance = 400;
        this.splitLeft.TabIndex = 0;
        this.grpRules.Controls.Add(this.lvRules);
        this.grpRules.Dock = System.Windows.Forms.DockStyle.Fill;
        this.grpRules.Location = new System.Drawing.Point(0, 0);
        this.grpRules.Name = "grpRules";
        this.grpRules.Size = new System.Drawing.Size(400, 200);
        this.grpRules.TabIndex = 0;
        this.grpRules.TabStop = false;
        this.grpRules.Text = "重命名规则（按顺序执行，可拖动调整顺序）";
        this.lvRules.AllowDrop = true;
        this.lvRules.Columns.AddRange(new System.Windows.Forms.ColumnHeader[] {
            this.chRuleOrder,
            this.chRuleEnabled,
            this.chRuleName,
            this.chRuleType,
            this.chRuleDesc});
        this.lvRules.Dock = System.Windows.Forms.DockStyle.Fill;
        this.lvRules.FullRowSelect = true;
        this.lvRules.GridLines = true;
        this.lvRules.HideSelection = false;
        this.lvRules.Location = new System.Drawing.Point(3, 19);
        this.lvRules.MultiSelect = false;
        this.lvRules.Name = "lvRules";
        this.lvRules.Size = new System.Drawing.Size(394, 178);
        this.lvRules.TabIndex = 0;
        this.lvRules.UseCompatibleStateImageBehavior = false;
        this.lvRules.View = System.Windows.Forms.View.Details;
        this.lvRules.ColumnClick += new System.Windows.Forms.ColumnClickEventHandler(this.lvRules_ColumnClick);
        this.lvRules.DoubleClick += new System.EventHandler(this.lvRules_DoubleClick);
        this.lvRules.ItemDrag += new System.Windows.Forms.ItemDragEventHandler(this.lvRules_ItemDrag);
        this.lvRules.DragDrop += new System.Windows.Forms.DragEventHandler(this.lvRules_DragDrop);
        this.lvRules.DragEnter += new System.Windows.Forms.DragEventHandler(this.lvRules_DragEnter);
        this.chRuleOrder.Text = "#";
        this.chRuleOrder.Width = 35;
        this.chRuleEnabled.Text = "启用";
        this.chRuleEnabled.Width = 40;
        this.chRuleName.Text = "规则名称";
        this.chRuleName.Width = 100;
        this.chRuleType.Text = "类型";
        this.chRuleType.Width = 70;
        this.chRuleDesc.Text = "描述";
        this.chRuleDesc.Width = 120;
        this.grpFiles.Controls.Add(this.lvFiles);
        this.grpFiles.Dock = System.Windows.Forms.DockStyle.Fill;
        this.grpFiles.Location = new System.Drawing.Point(0, 0);
        this.grpFiles.Name = "grpFiles";
        this.grpFiles.Size = new System.Drawing.Size(1200, 469);
        this.grpFiles.TabIndex = 0;
        this.grpFiles.TabStop = false;
        this.grpFiles.Text = "文件预览";
        this.lvFiles.AllowDrop = true;
        this.lvFiles.Columns.AddRange(new System.Windows.Forms.ColumnHeader[] {
            this.chFileIndex,
            this.chFileOriginal,
            this.chFileNew,
            this.chFileSize,
            this.chFileModified,
            this.chFileStatus});
        this.lvFiles.Dock = System.Windows.Forms.DockStyle.Fill;
        this.lvFiles.FullRowSelect = true;
        this.lvFiles.GridLines = true;
        this.lvFiles.HideSelection = false;
        this.lvFiles.Location = new System.Drawing.Point(3, 19);
        this.lvFiles.Name = "lvFiles";
        this.lvFiles.Size = new System.Drawing.Size(1194, 447);
        this.lvFiles.TabIndex = 0;
        this.lvFiles.UseCompatibleStateImageBehavior = false;
        this.lvFiles.View = System.Windows.Forms.View.Details;
        this.lvFiles.ColumnClick += new System.Windows.Forms.ColumnClickEventHandler(this.lvFiles_ColumnClick);
        this.lvFiles.DrawItem += new System.Windows.Forms.DrawListViewItemEventHandler(this.lvFiles_DrawItem);
        this.lvFiles.DrawSubItem += new System.Windows.Forms.DrawListViewSubItemEventHandler(this.lvFiles_DrawSubItem);
        this.lvFiles.DrawColumnHeader += new System.Windows.Forms.DrawListViewColumnHeaderEventHandler(this.lvFiles_DrawColumnHeader);
        this.lvFiles.DragDrop += new System.Windows.Forms.DragEventHandler(this.lvFiles_DragDrop);
        this.lvFiles.DragEnter += new System.Windows.Forms.DragEventHandler(this.lvFiles_DragEnter);
        this.chFileIndex.Text = "#";
        this.chFileIndex.Width = 40;
        this.chFileOriginal.Text = "原文件名";
        this.chFileOriginal.Width = 300;
        this.chFileNew.Text = "新文件名";
        this.chFileNew.Width = 300;
        this.chFileSize.Text = "大小";
        this.chFileSize.Width = 80;
        this.chFileModified.Text = "修改时间";
        this.chFileModified.Width = 130;
        this.chFileStatus.Text = "状态";
        this.chFileStatus.Width = 80;
        this.statusStrip.Items.AddRange(new System.Windows.Forms.ToolStripItem[] {
            this.lblStatus,
            this.lblFileCount,
            this.lblChangedCount,
            this.lblConflictCount});
        this.statusStrip.Location = new System.Drawing.Point(0, 700);
        this.statusStrip.Name = "statusStrip";
        this.statusStrip.Size = new System.Drawing.Size(1200, 22);
        this.statusStrip.TabIndex = 2;
        this.lblStatus.Name = "lblStatus";
        this.lblStatus.Size = new System.Drawing.Size(800, 17);
        this.lblStatus.Spring = true;
        this.lblStatus.Text = "就绪 - 拖拽文件到窗口或点击添加文件按钮开始";
        this.lblStatus.TextAlign = System.Drawing.ContentAlignment.MiddleLeft;
        this.lblFileCount.Name = "lblFileCount";
        this.lblFileCount.Size = new System.Drawing.Size(60, 17);
        this.lblFileCount.Text = "文件: 0";
        this.lblChangedCount.Name = "lblChangedCount";
        this.lblChangedCount.Size = new System.Drawing.Size(80, 17);
        this.lblChangedCount.Text = "变更: 0";
        this.lblConflictCount.Name = "lblConflictCount";
        this.lblConflictCount.Size = new System.Drawing.Size(80, 17);
        this.lblConflictCount.Text = "冲突: 0";
        this.ctxRules.Items.AddRange(new System.Windows.Forms.ToolStripItem[] {
            this.ctxAddRule,
            this.ctxEditRule,
            this.ctxDeleteRule,
            this.ctxSep1,
            this.ctxMoveUp,
            this.ctxMoveDown});
        this.ctxRules.Name = "ctxRules";
        this.ctxRules.Size = new System.Drawing.Size(149, 142);
        this.ctxAddRule.Name = "ctxAddRule";
        this.ctxAddRule.Size = new System.Drawing.Size(148, 22);
        this.ctxAddRule.Text = "添加规则...";
        this.ctxAddRule.Click += new System.EventHandler(this.btnAddRuleDropDown_Click);
        this.ctxEditRule.Name = "ctxEditRule";
        this.ctxEditRule.Size = new System.Drawing.Size(148, 22);
        this.ctxEditRule.Text = "编辑规则...";
        this.ctxEditRule.Click += new System.EventHandler(this.btnEditRule_Click);
        this.ctxDeleteRule.Name = "ctxDeleteRule";
        this.ctxDeleteRule.Size = new System.Drawing.Size(148, 22);
        this.ctxDeleteRule.Text = "删除规则";
        this.ctxDeleteRule.Click += new System.EventHandler(this.btnDeleteRule_Click);
        this.ctxSep1.Name = "ctxSep1";
        this.ctxSep1.Size = new System.Drawing.Size(145, 6);
        this.ctxMoveUp.Name = "ctxMoveUp";
        this.ctxMoveUp.Size = new System.Drawing.Size(148, 22);
        this.ctxMoveUp.Text = "上移";
        this.ctxMoveUp.Click += new System.EventHandler(this.btnMoveUp_Click);
        this.ctxMoveDown.Name = "ctxMoveDown";
        this.ctxMoveDown.Size = new System.Drawing.Size(148, 22);
        this.ctxMoveDown.Text = "下移";
        this.ctxMoveDown.Click += new System.EventHandler(this.btnMoveDown_Click);
        this.ctxFiles.Items.AddRange(new System.Windows.Forms.ToolStripItem[] {
            this.ctxRemoveFile,
            this.ctxClearFiles,
            this.ctxSep2,
            this.ctxOpenLocation});
        this.ctxFiles.Name = "ctxFiles";
        this.ctxFiles.Size = new System.Drawing.Size(149, 98);
        this.ctxRemoveFile.Name = "ctxRemoveFile";
        this.ctxRemoveFile.Size = new System.Drawing.Size(148, 22);
        this.ctxRemoveFile.Text = "移除选中文件";
        this.ctxRemoveFile.Click += new System.EventHandler(this.ctxRemoveFile_Click);
        this.ctxClearFiles.Name = "ctxClearFiles";
        this.ctxClearFiles.Size = new System.Drawing.Size(148, 22);
        this.ctxClearFiles.Text = "清空所有文件";
        this.ctxClearFiles.Click += new System.EventHandler(this.ctxClearFiles_Click);
        this.ctxSep2.Name = "ctxSep2";
        this.ctxSep2.Size = new System.Drawing.Size(145, 6);
        this.ctxOpenLocation.Name = "ctxOpenLocation";
        this.ctxOpenLocation.Size = new System.Drawing.Size(148, 22);
        this.ctxOpenLocation.Text = "打开文件位置";
        this.ctxOpenLocation.Click += new System.EventHandler(this.ctxOpenLocation_Click);
        this.lvRules.ContextMenuStrip = this.ctxRules;
        this.lvFiles.ContextMenuStrip = this.ctxFiles;
        this.AutoScaleDimensions = new System.Drawing.SizeF(7F, 17F);
        this.AutoScaleMode = System.Windows.Forms.AutoScaleMode.Font;
        this.ClientSize = new System.Drawing.Size(1200, 722);
        this.Controls.Add(this.splitMain);
        this.Controls.Add(this.toolStrip);
        this.Controls.Add(this.statusStrip);
        this.Font = new System.Drawing.Font("Microsoft YaHei UI", 9F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point);
        this.KeyPreview = true;
        this.MinimumSize = new System.Drawing.Size(900, 600);
        this.Name = "MainForm";
        this.StartPosition = System.Windows.Forms.FormStartPosition.CenterScreen;
        this.Text = "批量重命名工具 v1.0";
        this.AllowDrop = true;
        this.DragDrop += new System.Windows.Forms.DragEventHandler(this.MainForm_DragDrop);
        this.DragEnter += new System.Windows.Forms.DragEventHandler(this.MainForm_DragEnter);
        this.KeyDown += new System.Windows.Forms.KeyEventHandler(this.MainForm_KeyDown);
        this.Load += new System.EventHandler(this.MainForm_Load);
        this.toolStrip.ResumeLayout(false);
        this.toolStrip.PerformLayout();
        this.splitMain.Panel1.ResumeLayout(false);
        this.splitMain.Panel2.ResumeLayout(false);
        ((System.ComponentModel.ISupportInitialize)(this.splitMain)).EndInit();
        this.splitMain.ResumeLayout(false);
        this.splitLeft.Panel1.ResumeLayout(false);
        this.splitLeft.Panel2.ResumeLayout(false);
        ((System.ComponentModel.ISupportInitialize)(this.splitLeft)).EndInit();
        this.splitLeft.ResumeLayout(false);
        this.grpRules.ResumeLayout(false);
        this.grpFiles.ResumeLayout(false);
        this.statusStrip.ResumeLayout(false);
        this.statusStrip.PerformLayout();
        this.ctxRules.ResumeLayout(false);
        this.ctxFiles.ResumeLayout(false);
        this.ResumeLayout(false);
        this.PerformLayout();
    }
}
