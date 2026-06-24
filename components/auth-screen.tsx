'use client'

import { useState } from 'react'
import { Trophy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useStore } from '@/lib/store'

type Mode = 'login' | 'register'

export function AuthScreen() {
  const { login, register } = useStore()
  const [mode, setMode] = useState<Mode>('login')

  const [fullName, setFullName] = useState('')
  const [loginValue, setLoginValue] = useState('')
  const [password, setPassword] = useState('')

  function resetFields(keepLogin = false) {
    setFullName('')
    if (!keepLogin) setLoginValue('')
    setPassword('')
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!loginValue || !password) {
      toast.error('Informe login e senha.')
      return
    }
    const result = login(loginValue, password)
    if (result.status === 'ok') {
      toast.success(`Bem-vindo, ${result.user.fullName.split(' ')[0]}!`)
    } else if (result.status === 'wrong-password') {
      toast.error('Senha incorreta.')
    } else {
      toast('Você ainda não tem cadastro. Complete seu cadastro para entrar.')
      setMode('register')
    }
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    if (!fullName || !loginValue || !password) {
      toast.error('Preencha todos os campos.')
      return
    }
    const result = register(fullName, loginValue, password)
    if (result.status === 'ok') {
      toast.success('Cadastro concluído! Você já está logado.')
    } else {
      toast.error('Este login já está em uso. Tente outro.')
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="mb-6 flex flex-col items-center gap-3 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Trophy className="size-7" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-balance">Bolão da Copa</h1>
          <p className="text-sm text-muted-foreground">
            Aposte nos placares e concorra ao prêmio
          </p>
        </div>
      </div>

      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>{mode === 'login' ? 'Entrar' : 'Criar cadastro'}</CardTitle>
          <CardDescription>
            {mode === 'login'
              ? 'Use seu login e senha para apostar.'
              : 'Informe seus dados para participar do bolão.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="login">Login</Label>
                <Input
                  id="login"
                  value={loginValue}
                  onChange={(e) => setLoginValue(e.target.value)}
                  placeholder="seu_login"
                  autoComplete="username"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  autoComplete="current-password"
                />
              </div>
              <Button type="submit" className="w-full">
                Entrar
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Não tem cadastro?{' '}
                <button
                  type="button"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                  onClick={() => {
                    setMode('register')
                    resetFields(true)
                  }}
                >
                  Cadastre-se
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="fullName">Nome completo</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Seu nome completo"
                  autoComplete="name"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="reg-login">Login</Label>
                <Input
                  id="reg-login"
                  value={loginValue}
                  onChange={(e) => setLoginValue(e.target.value)}
                  placeholder="escolha_um_login"
                  autoComplete="username"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="reg-password">Senha</Label>
                <Input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  autoComplete="new-password"
                />
              </div>
              <Button type="submit" className="w-full">
                Cadastrar e entrar
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Já tem cadastro?{' '}
                <button
                  type="button"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                  onClick={() => {
                    setMode('login')
                    resetFields(true)
                  }}
                >
                  Entrar
                </button>
              </p>
            </form>
          )}
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Admin de teste: login <span className="font-mono">admin</span> / senha{' '}
        <span className="font-mono">admin123</span>
      </p>
    </main>
  )
}
