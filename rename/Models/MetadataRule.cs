namespace BatchRename.Models;

public class MetadataRule : RenameRuleBase
{
    public override RuleType RuleType => RuleType.Metadata;
    public MetadataType MetadataType { get; set; } = MetadataType.EXIF_DateTaken;
    public SequencePosition Position { get; set; } = SequencePosition.Prefix;
    public int InsertPosition { get; set; } = 0;
    public string Separator { get; set; } = "_";
    public string FallbackValue { get; set; } = "Unknown";

    public override string Apply(string input, FileItem fileItem, int fileIndex)
    {
        if (!Enabled) return input;

        string metadataValue = GetMetadataValue(fileItem);
        if (string.IsNullOrEmpty(metadataValue))
            metadataValue = FallbackValue;

        string text = ApplyToExtension ? input : Path.GetFileNameWithoutExtension(input);
        string ext = ApplyToExtension ? string.Empty : Path.GetExtension(input);

        string result = Position switch
        {
            SequencePosition.Prefix => metadataValue + Separator + text,
            SequencePosition.Suffix => text + Separator + metadataValue,
            SequencePosition.Insert => InsertAt(text, metadataValue, InsertPosition),
            _ => text
        };

        return result + ext;
    }

    private string GetMetadataValue(FileItem fileItem)
    {
        if (fileItem.Metadata == null) return string.Empty;
        
        string key = MetadataType.ToString();
        return fileItem.Metadata.TryGetValue(key, out string? value) ? value ?? string.Empty : string.Empty;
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
        string metaStr = MetadataType.ToString().Replace("_", ": ");
        return $"元数据: {metaStr}, 位置={posStr}";
    }
}
