namespace BatchRename.Models;

public class SequenceRule : RenameRuleBase
{
    public override RuleType RuleType => RuleType.Sequence;
    public int Start { get; set; } = 1;
    public int Step { get; set; } = 1;
    public int Digits { get; set; } = 3;
    public SequencePosition Position { get; set; } = SequencePosition.Prefix;
    public int InsertPosition { get; set; } = 0;
    public string Separator { get; set; } = "_";

    public override string Apply(string input, FileItem fileItem, int fileIndex)
    {
        if (!Enabled) return input;

        int currentValue = Start + (fileIndex * Step);
        string sequence = currentValue.ToString(new string('0', Digits));
        string text = ApplyToExtension ? input : Path.GetFileNameWithoutExtension(input);
        string ext = ApplyToExtension ? string.Empty : Path.GetExtension(input);

        string result = Position switch
        {
            SequencePosition.Prefix => sequence + Separator + text,
            SequencePosition.Suffix => text + Separator + sequence,
            SequencePosition.Insert => InsertAt(text, sequence, InsertPosition),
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
        return $"序号: 起始={Start}, 步进={Step}, 位数={Digits}, 位置={posStr}";
    }
}
