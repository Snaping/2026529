using System.Globalization;

namespace BatchRename.Models;

public class CaseConvertRule : RenameRuleBase
{
    public override RuleType RuleType => RuleType.CaseConvert;
    public CaseType CaseType { get; set; } = CaseType.Lower;

    public override string Apply(string input, FileItem fileItem, int fileIndex)
    {
        if (!Enabled) return input;

        string text = ApplyToExtension ? input : Path.GetFileNameWithoutExtension(input);
        string ext = ApplyToExtension ? string.Empty : Path.GetExtension(input);

        string result = CaseType switch
        {
            CaseType.Upper => text.ToUpper(),
            CaseType.Lower => text.ToLower(),
            CaseType.Title => CultureInfo.CurrentCulture.TextInfo.ToTitleCase(text.ToLower()),
            CaseType.Capitalize => CapitalizeFirst(text),
            CaseType.Toggle => ToggleCase(text),
            _ => text
        };

        return result + ext;
    }

    private string CapitalizeFirst(string text)
    {
        if (string.IsNullOrEmpty(text)) return text;
        return char.ToUpper(text[0]) + text.Substring(1).ToLower();
    }

    private string ToggleCase(string text)
    {
        char[] chars = text.ToCharArray();
        for (int i = 0; i < chars.Length; i++)
        {
            if (char.IsUpper(chars[i]))
                chars[i] = char.ToLower(chars[i]);
            else if (char.IsLower(chars[i]))
                chars[i] = char.ToUpper(chars[i]);
        }
        return new string(chars);
    }

    public override string GetDescription()
    {
        string typeStr = CaseType switch
        {
            CaseType.Upper => "全部大写",
            CaseType.Lower => "全部小写",
            CaseType.Title => "每个单词首字母大写",
            CaseType.Capitalize => "首字母大写",
            CaseType.Toggle => "大小写翻转",
            _ => ""
        };
        return $"大小写转换: {typeStr}";
    }
}
