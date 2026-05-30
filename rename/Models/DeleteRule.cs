namespace BatchRename.Models;

public class DeleteRule : RenameRuleBase
{
    public override RuleType RuleType => RuleType.Delete;
    public int StartPos { get; set; } = 0;
    public int Length { get; set; } = 1;
    public bool FromEnd { get; set; } = false;
    public string DeleteChars { get; set; } = string.Empty;

    public override string Apply(string input, FileItem fileItem, int fileIndex)
    {
        if (!Enabled) return input;

        string text = ApplyToExtension ? input : Path.GetFileNameWithoutExtension(input);
        string ext = ApplyToExtension ? string.Empty : Path.GetExtension(input);

        if (!string.IsNullOrEmpty(DeleteChars))
        {
            foreach (char c in DeleteChars)
            {
                text = text.Replace(c.ToString(), string.Empty);
            }
        }
        else
        {
            int start = FromEnd ? text.Length - StartPos - Length : StartPos;
            if (start < 0) start = 0;
            if (start >= text.Length) return text + ext;
            int length = Math.Min(Length, text.Length - start);
            text = text.Remove(start, length);
        }

        return text + ext;
    }

    public override string GetDescription()
    {
        if (!string.IsNullOrEmpty(DeleteChars))
        {
            return $"删除字符: \"{DeleteChars}\"";
        }
        return $"删除: 位置={StartPos}, 长度={Length} {(FromEnd ? "(从末尾)" : "")}";
    }
}
