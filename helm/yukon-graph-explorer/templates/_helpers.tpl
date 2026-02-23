{{/*
Common labels
*/}}
{{- define "yukon-graph-explorer.labels" -}}
app: yukon-graph-explorer
{{- end }}

{{/*
Backend image
*/}}
{{- define "yukon-graph-explorer.backendImage" -}}
{{ .Values.image.registry }}/yukon-graph-explorer-be:{{ .Values.image.tag }}
{{- end }}

{{/*
Frontend image
*/}}
{{- define "yukon-graph-explorer.frontendImage" -}}
{{ .Values.image.registry }}/yukon-graph-explorer-fe:{{ .Values.image.tag }}
{{- end }}
