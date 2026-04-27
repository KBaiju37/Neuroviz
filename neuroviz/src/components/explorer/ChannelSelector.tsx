'use client';

interface ChannelSelectorProps {
  channels: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

export function ChannelSelector({ channels, selected, onChange }: ChannelSelectorProps) {
  const toggleChannel = (channel: string) => {
    if (selected.includes(channel)) {
      onChange(selected.filter(ch => ch !== channel));
    } else {
      onChange([...selected, channel]);
    }
  };
  
  return (
    <div className="grid grid-cols-2 gap-2 max-h-96 overflow-y-auto">
      {channels.sort().map((channel) => (
        <label key={channel} className="flex items-center space-x-2 text-sm">
          <input
            type="checkbox"
            checked={selected.includes(channel)}
            onChange={() => toggleChannel(channel)}
            className="rounded border-gray-300 text-blue-600"
          />
          <span>{channel}</span>
        </label>
      ))}
    </div>
  );
}
