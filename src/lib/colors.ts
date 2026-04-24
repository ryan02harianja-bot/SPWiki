export const colorMap: Record<string, { bg:string; text:string; badge:string; border:string; light:string; dot:string }> = {
  blue:   { bg:'bg-blue-600',    text:'text-blue-600',    badge:'bg-blue-50 text-blue-700',    border:'border-blue-200',    light:'bg-blue-50',    dot:'bg-blue-500'   },
  green:  { bg:'bg-emerald-600', text:'text-emerald-600', badge:'bg-emerald-50 text-emerald-700', border:'border-emerald-200', light:'bg-emerald-50', dot:'bg-emerald-500'},
  red:    { bg:'bg-rose-600',    text:'text-rose-600',    badge:'bg-rose-50 text-rose-700',    border:'border-rose-200',    light:'bg-rose-50',    dot:'bg-rose-500'   },
  yellow: { bg:'bg-amber-500',   text:'text-amber-600',   badge:'bg-amber-50 text-amber-700',  border:'border-amber-200',   light:'bg-amber-50',   dot:'bg-amber-500'  },
  orange: { bg:'bg-orange-500',  text:'text-orange-600',  badge:'bg-orange-50 text-orange-700',border:'border-orange-200',  light:'bg-orange-50',  dot:'bg-orange-500' },
  pink:   { bg:'bg-pink-600',    text:'text-pink-600',    badge:'bg-pink-50 text-pink-700',    border:'border-pink-200',    light:'bg-pink-50',    dot:'bg-pink-500'   },
  purple: { bg:'bg-purple-600',  text:'text-purple-600',  badge:'bg-purple-50 text-purple-700',border:'border-purple-200',  light:'bg-purple-50',  dot:'bg-purple-500' },
  teal:   { bg:'bg-teal-600',    text:'text-teal-600',    badge:'bg-teal-50 text-teal-700',    border:'border-teal-200',    light:'bg-teal-50',    dot:'bg-teal-500'   },
}
export const getColor = (w: string) => colorMap[w] ?? colorMap.blue
