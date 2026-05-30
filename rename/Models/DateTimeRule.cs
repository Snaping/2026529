namespace BatchRename.Models;

public class DateTimeRule : RenameRuleBase
{
    public override RuleType RuleType => RuleType.DateTime;
    public DateTimeFormat Format { get; set; } = DateTimeFormat.yyyyMMdd;
    public string CustomFormat { get; set; } = "yyyyMMdd";
    public SequencePosition Position { get; set; } = SequencePosition.Prefix;
    public int InsertPosition { get; set; } = 0;
    public string Separator { get; set; } = "_";
    public bool UseCreatedTime { get; set; } = false;

    public override string Apply(string input, FileItem fileItem, int fileIndex)
    {
        if (!Enabled) return input;

        DateTime dateTime = UseCreatedTime ? fileItem.CreatedTime : fileItem.ModifiedTime;
        string formatStr = Format switch
        {
            DateTimeFormat.Custom => CustomFormat,
            DateTimeFormat.yyyyMMdd => "yyyyMMdd",
            DateTimeFormat.yyyy_MM_dd => "yyyy_MM_dd",
            DateTimeFormat.yyyyMMddHHmmss => "yyyyMMddHHmmss",
            DateTimeFormat.FileTime => dateTime.ToFileTime().ToString(),
            _ => "yyyyMMdd"
        };

        string dateStr = dateTime.ToString(formatStr);
        string text = ApplyToExtension ? input : Path.GetFileNameWithoutExtension(input);
        string ext = ApplyToExtension ? string.Empty : Path.GetExtension(input);

        string result = Position switch
        {
            SequencePosition.Prefix => dateStr + Separator + text,
            SequencePosition.Suffix => text + Separator + dateStr,
            SequencePosition.Insert => InsertAt(text, dateStr, InsertPosition),
            _ => text
        };

        return result + ext;
    }

    private string InsertAt(string text, string insertText, int pos)
    {
        if (pos <= 0) return insertText + text;
        if (pos >= text.Length) return text + insertText;
        return text.Insert(pos, insertText);
    }

    public override string GetDescription()
    {
        string posStr = Position switch
        {
            SequencePosition.Prefix => "前缀",
            SequencePosition.Suffix => "后缀",
            SequencePosition.Insert => $"插入位置{InsertPosition}",
            _ => ""
        };
        string timeStr = UseCreatedTime ? "创建时间" : "修改时间";
        return $"日期时间: {timeStr}, 格式={formatStr()}, 位置={posStr}";
    }

    private string formatStr()
    {
        return Format switch
        {
            DateTimeFormat.Custom => CustomFormat,
            DateTimeFormat.yyyyMMdd => "yyyyMMdd",
            DateTimeFormat.yyyy_MM_dd => "yyyy_MM_dd",
            DateTimeFormat.yyyyMMddHHmmss => "yyyyMMddHHmmss",
            DateTimeFormat.FileTime => "FileTime",
            _ => ""
        };
    }
}
