#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
build_clean_dec_meta_ads_ci.py
CI-native 1st-generation UHD 60FPS CRF 14 + 2x-Retina PNG builder for December 2026 Meta Ads.
Produces 100% A/B-dong-free visuals paired with Google Flow Music (Lyria 3.5) zero-vocal masters 02 & 04.
"""
import argparse
import base64
import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import List, Tuple

import cv2
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

W, H = 1080, 1920
FPS = 60

GFONTS_LINK = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@600;700;800;900&family=Noto+Sans+KR:wght@600;700;800;900&display=swap" rel="stylesheet">'
)

FONT_CSS = """
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
  body {
    font-family: 'Inter Display', 'Inter', 'Noto Sans CJK KR', 'Noto Sans KR', sans-serif;
    word-break: keep-all;
    overflow: hidden;
  }
"""


def file_to_data_uri(path: Path, mime: str = "image/jpeg") -> str:
    b64 = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def build_main_01_html(bg_uri: str) -> str:
    return f"""<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">{GFONTS_LINK}<style>
{FONT_CSS}
.canvas {{
  width: 1080px; height: 1350px; position: relative; background: #0B0D12; color: #FFFFFF;
}}
.bg {{
  position: absolute; inset: 0;
  background-image: url('{bg_uri}');
  background-size: cover; background-position: center 62%;
}}
.scrim {{
  position: absolute; inset: 0;
  background: linear-gradient(180deg,
    rgba(9,11,16,0.95) 0%,
    rgba(9,11,16,0.90) 34%,
    rgba(9,11,16,0.34) 56%,
    rgba(9,11,16,0.16) 76%,
    rgba(9,11,16,0.88) 100%);
}}
.top-bar {{
  position: absolute; top: 58px; left: 64px; right: 64px;
  display: flex; justify-content: space-between; align-items: center;
  padding-bottom: 24px; border-bottom: 1px solid rgba(255,255,255,0.16);
  font-size: 22px; font-weight: 800; letter-spacing: -0.02em;
}}
.top-right {{ color: #FFD43B; font-weight: 800; }}
.hero {{
  position: absolute; top: 136px; left: 64px; right: 64px;
}}
.eyebrow {{
  color: #FFD43B; font-size: 31px; font-weight: 800; letter-spacing: -0.03em;
  margin-bottom: 22px;
}}
.h1 {{
  font-size: 102px; font-weight: 900; line-height: 1.13; letter-spacing: -0.045em;
  color: #FFFFFF; text-shadow: 0 8px 28px rgba(0,0,0,0.45);
}}
.h1 .gold {{ color: #FFD43B; }}
.divider {{
  margin-top: 34px; margin-bottom: 24px;
  height: 1px; background: rgba(255,255,255,0.20);
}}
.sub {{
  font-size: 27px; font-weight: 700; color: rgba(244,247,252,0.94);
  letter-spacing: -0.025em;
}}
.bottom-bar {{
  position: absolute; bottom: 44px; left: 64px; right: 64px;
  padding-top: 26px; border-top: 1px solid rgba(255,212,59,0.42);
  display: flex; justify-content: space-between; align-items: center;
}}
.bot-q {{
  font-size: 31px; font-weight: 800; letter-spacing: -0.03em; color: #FFFFFF;
}}
.bot-q span {{ color: #FFD43B; }}
.cta {{
  background: #FFD43B; color: #0B0D12;
  font-size: 27px; font-weight: 900; letter-spacing: -0.03em;
  padding: 20px 36px; border-radius: 14px;
}}
</style></head><body>
<div class="canvas">
  <div class="bg"></div>
  <div class="scrim"></div>
  <div class="top-bar">
    <div>LOTTE HIMART 경기광주점</div>
    <div class="top-right">12월 연말결산 · 한정배정</div>
  </div>
  <div class="hero">
    <div class="eyebrow">인터넷 최저가 그대로 결제하기 전 잠깐!</div>
    <div class="h1">삼성·LG 따로 봤다면<br><span class="gold">12월 견적</span> 다시 보세요</div>
    <div class="divider"></div>
    <div class="sub">삼성·LG 한자리 동시 비교 · 연말결산 지점 추가 지원금 · 비대면 선견적 가능</div>
  </div>
  <div class="bottom-bar">
    <div class="bot-q">내가 고른 가전, <span>얼마나 더 빠질까요?</span></div>
    <div class="cta">내 혜택가 조회 ›</div>
  </div>
</div>
</body></html>"""


def build_main_02_html() -> str:
    return f"""<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">{GFONTS_LINK}<style>
{FONT_CSS}
.canvas {{
  width: 1080px; height: 1350px; position: relative; background: #F2EFE9; color: #0B0F17;
  padding: 58px 64px 48px 64px; display: flex; flex-direction: column; justify-content: space-between;
}}
.top-bar {{
  display: flex; justify-content: space-between; align-items: center;
  padding-bottom: 22px; border-bottom: 2px solid #0B0F17;
  font-size: 22px; font-weight: 800; letter-spacing: -0.02em;
}}
.top-right {{ color: #DF1E42; font-weight: 800; }}
.header-block {{ margin-top: 36px; }}
.eyebrow {{
  color: #DF1E42; font-size: 29px; font-weight: 800; letter-spacing: -0.03em;
  margin-bottom: 18px;
}}
.h1 {{
  font-size: 84px; font-weight: 900; line-height: 1.14; letter-spacing: -0.045em; color: #0B0F17;
}}
.h1 .accent {{ color: #DF1E42; }}
.cards {{
  margin-top: 38px; background: #FFFFFF;
  border-top: 3px solid #0B0F17; border-bottom: 3px solid #0B0F17;
}}
.card-row {{
  display: flex; align-items: flex-start; gap: 36px;
  padding: 38px 42px;
  border-bottom: 1px solid #E6E2DA;
}}
.card-row:last-child {{ border-bottom: none; }}
.num {{
  font-family: 'Inter Display', 'Inter', sans-serif;
  font-size: 62px; font-weight: 900; line-height: 1.0; color: #DF1E42;
  min-width: 92px; letter-spacing: -0.04em; padding-top: 4px;
}}
.c-title {{
  font-size: 36px; font-weight: 900; color: #0B0F17; letter-spacing: -0.035em;
  margin-bottom: 12px;
}}
.c-desc {{
  font-size: 24px; font-weight: 600; color: #334155; line-height: 1.44; letter-spacing: -0.02em;
}}
.footer {{
  margin-top: 34px; background: #0B0F17; border-radius: 4px;
  padding: 32px 40px; display: flex; justify-content: space-between; align-items: center;
}}
.f-title {{ color: #FFD43B; font-size: 32px; font-weight: 900; letter-spacing: -0.03em; margin-bottom: 8px; }}
.f-addr {{ color: rgba(255,255,255,0.88); font-size: 22px; font-weight: 600; letter-spacing: -0.02em; }}
.f-cta {{
  background: #DF1E42; color: #FFFFFF;
  font-size: 26px; font-weight: 900; letter-spacing: -0.025em;
  padding: 20px 34px; border-radius: 6px;
}}
</style></head><body>
<div class="canvas">
  <div>
    <div class="top-bar">
      <div>LOTTE HIMART 경기광주점</div>
      <div class="top-right">12월 연말결산 VIP 체크포인트</div>
    </div>
    <div class="header-block">
      <div class="eyebrow">발품 팔기 전 30초만 확인해 보세요</div>
      <div class="h1">먼저 물어본 분들이<br>결국 더 아끼는 <span class="accent">3</span>가지 이유</div>
    </div>
    <div class="cards">
      <div class="card-row">
        <div class="num">01</div>
        <div>
          <div class="c-title">삼성·LG 동급 모델 한자리 맞비교</div>
          <div class="c-desc">매장 두 곳 따로 돌 필요 없이 대형 프리미엄 쇼룸에서 실물과 최종 체감가를 한 번에 비교</div>
        </div>
      </div>
      <div class="card-row">
        <div class="num">02</div>
        <div>
          <div class="c-title">인터넷에 안 뜨는 12월 지점 결산 특전</div>
          <div class="c-desc">입주·혼수 다품목 추가 지원금부터 단품 교체 연말 결산 물량까지 당월 지점 혜택 반영</div>
        </div>
      </div>
      <div class="card-row">
        <div class="num">03</div>
        <div>
          <div class="c-title">비대면 비교표 수령 · 대기 없는 방문 예약</div>
          <div class="c-desc">부담 없이 카톡·문자로 견적표를 먼저 받거나, 방문 예약 시 전담 매니저 1:1 우선 배정</div>
        </div>
      </div>
    </div>
  </div>
  <div class="footer">
    <div>
      <div class="f-title">롯데하이마트 경기광주점</div>
      <div class="f-addr">경기도 광주시 이배재로 8 (탄벌동) · 전용 대형 무료주차</div>
    </div>
    <div class="f-cta">30초 견적·방문 예약 ›</div>
  </div>
</div>
</body></html>"""


def build_main_03_cover_html(bg_uri: str) -> str:
    return f"""<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">{GFONTS_LINK}<style>
{FONT_CSS}
.canvas {{
  width: 1080px; height: 1920px; position: relative; background: #0B0D12; color: #FFFFFF;
}}
.bg {{
  position: absolute; inset: 0;
  background-image: url('{bg_uri}');
  background-size: cover; background-position: center 58%;
}}
.scrim {{
  position: absolute; inset: 0;
  background: linear-gradient(180deg,
    rgba(9,11,16,0.96) 0%,
    rgba(9,11,16,0.92) 36%,
    rgba(9,11,16,0.34) 56%,
    rgba(9,11,16,0.22) 74%,
    rgba(9,11,16,0.92) 100%);
}}
.safe-wrap {{
  position: absolute; top: 318px; bottom: 318px; left: 72px; right: 72px;
  display: flex; flex-direction: column; justify-content: space-between;
}}
.top-bar {{
  display: flex; justify-content: space-between; align-items: center;
  padding-bottom: 22px; border-bottom: 1px solid rgba(255,255,255,0.18);
  font-size: 22px; font-weight: 800; letter-spacing: -0.02em;
}}
.top-right {{ color: #FFD43B; font-weight: 800; }}
.hero {{ margin-top: 34px; }}
.eyebrow {{
  color: #FFD43B; font-size: 31px; font-weight: 800; letter-spacing: -0.03em;
  margin-bottom: 22px;
}}
.h1 {{
  font-size: 98px; font-weight: 900; line-height: 1.14; letter-spacing: -0.045em;
  color: #FFFFFF; text-shadow: 0 8px 28px rgba(0,0,0,0.45);
}}
.h1 .gold {{ color: #FFD43B; }}
.divider {{
  margin-top: 34px; margin-bottom: 24px;
  height: 1px; background: rgba(255,255,255,0.20);
}}
.sub {{
  font-size: 28px; font-weight: 700; color: rgba(244,247,252,0.94);
  letter-spacing: -0.025em;
}}
.bottom-bar {{
  padding-top: 26px; border-top: 1px solid rgba(255,212,59,0.45);
  display: flex; justify-content: space-between; align-items: center;
}}
.bot-q {{ font-size: 31px; font-weight: 800; letter-spacing: -0.03em; color: #FFFFFF; }}
.cta {{
  background: #FFD43B; color: #0B0D12;
  font-size: 27px; font-weight: 900; letter-spacing: -0.03em;
  padding: 20px 36px; border-radius: 14px;
}}
</style></head><body>
<div class="canvas">
  <div class="bg"></div>
  <div class="scrim"></div>
  <div class="safe-wrap">
    <div>
      <div class="top-bar">
        <div>LOTTE HIMART 경기광주점</div>
        <div class="top-right">12월 연말결산 특전</div>
      </div>
      <div class="hero">
        <div class="eyebrow">인터넷 최저가 결제 전 10초 체크</div>
        <div class="h1">삼성·LG 따로 봤다면<br><span class="gold">12월 견적</span> 다시 보세요</div>
        <div class="divider"></div>
        <div class="sub">삼성·LG 한자리 동시 비교 · 연말결산 추가 지원금 조회</div>
      </div>
    </div>
    <div class="bottom-bar">
      <div class="bot-q">내 품목 얼마나 더 빠질까?</div>
      <div class="cta">30초 비교표 신청</div>
    </div>
  </div>
</div>
</body></html>"""


def build_main_reel_overlays_html() -> str:
    cuts = [
        {
            "tag": "12월 결산 · CHECK 01",
            "eyebrow": "인터넷 최저가 결제하기 전 잠깐!",
            "l1": "삼성 · LG 따로 봤다면",
            "l2": "12월 견적 다시 보세요",
            "sub": "내 관심 가전, 지점 결산가로 얼마나 더 내려갈까?",
            "bot_l": "이사 · 혼수 · 단품 교체 전 품목 대상",
            "bot_r": "내 혜택 조회 ›",
        },
        {
            "tag": "12월 결산 · CHECK 02",
            "eyebrow": "두 번 발품 팔 필요 없는 한자리 비교",
            "l1": "삼성 · LG 동급 모델",
            "l2": "한자리에서 맞비교",
            "sub": "대형 프리미엄 쇼룸에서 실물부터 최종 체감가까지 즉시 대조",
            "bot_l": "온라인에 안 뜨는 12월 지점 추가 지원금 반영",
            "bot_r": "비교표 신청 ›",
        },
        {
            "tag": "12월 결산 · CHECK 03",
            "eyebrow": "전화 부담 제로 · 원하는 방식대로",
            "l1": "카톡 선견적 OK",
            "l2": "방문 시 전담 1:1 배정",
            "sub": "비교표 먼저 받아보고 마음에 들 때 편하게 방문하세요",
            "bot_l": "하단 버튼 누르고 30초 만에 내 혜택가 확인",
            "bot_r": "예약·문의하기 ›",
        },
    ]
    panels_html = ""
    for c in cuts:
        panels_html += f"""
        <div class="panel dark-cut">
          <div class="safe-box">
            <div>
              <div class="top-row">
                <span>LOTTE HIMART 경기광주점</span>
                <span class="gold">{c['tag']}</span>
              </div>
              <div class="eyebrow">{c['eyebrow']}</div>
              <div class="headline">{c['l1']}<br><span class="gold">{c['l2']}</span></div>
              <div class="rule-gold"></div>
              <div class="sub">{c['sub']}</div>
            </div>
            <div class="bot-pill">
              <span class="bot-l">{c['bot_l']}</span>
              <span class="bot-r">{c['bot_r']}</span>
            </div>
          </div>
        </div>
        """

    endcard_html = """
    <div class="panel endcard">
      <div class="safe-box end-inner">
        <div>
          <div class="end-kicker">LOTTE HIMART OFFICIAL SHOWROOM</div>
          <div class="end-rule"></div>
          <div class="end-brand">롯데하이마트 경기광주점</div>
          <div class="end-sub">내 가전 12월 결산 혜택가 조회</div>
          <div class="white-card">
            <div class="b-item"><span class="dot"></span>삼성 · LG 다품목 · 단품 동시 비교표 발송</div>
            <div class="b-item"><span class="dot"></span>12월 연말결산 지점 특별 지원금 추가 반영</div>
            <div class="b-item"><span class="dot"></span>사전 방문 예약 시 대기 없는 전담 매니저 배정</div>
          </div>
        </div>
        <div class="addr-card">
          <div class="addr-main">경기도 광주시 이배재로 8 (탄벌동)</div>
          <div class="addr-sub">대형 프리미엄 쇼룸 · 전용 무료주차 완비</div>
          <div class="addr-div"></div>
          <div class="addr-tel-row">
            <span class="tel-lbl">상담·예약 문의</span>
            <span class="tel-num">031-767-1044</span>
          </div>
        </div>
      </div>
    </div>
    """

    return f"""<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">{GFONTS_LINK}<style>
{FONT_CSS}
html, body {{ background: transparent; width: 4320px; height: 1920px; }}
.sheet {{ display: flex; width: 4320px; height: 1920px; background: transparent; }}
.panel {{ width: 1080px; height: 1920px; position: relative; flex-shrink: 0; }}
.dark-cut {{
  background: linear-gradient(180deg,
    rgba(8,10,15,0.82) 0%,
    rgba(8,10,15,0.66) 36%,
    rgba(8,10,15,0.06) 58%,
    rgba(8,10,15,0.68) 100%);
  color: #FFFFFF;
}}
.safe-box {{
  position: absolute; top: 300px; bottom: 320px; left: 88px; right: 88px;
  display: flex; flex-direction: column; justify-content: space-between;
}}
.top-row {{
  display: flex; justify-content: space-between; align-items: center;
  padding-bottom: 18px; border-bottom: 1px solid rgba(255,255,255,0.22);
  font-size: 21px; font-weight: 800; letter-spacing: -0.02em;
}}
.gold {{ color: #FFD43B; }}
.eyebrow {{
  margin-top: 32px; color: #FFD43B; font-size: 28px; font-weight: 800; letter-spacing: -0.03em;
}}
.headline {{
  margin-top: 16px; font-size: 78px; font-weight: 900; line-height: 1.15;
  letter-spacing: -0.045em; text-shadow: 0 6px 24px rgba(0,0,0,0.55);
}}
.rule-gold {{
  margin-top: 22px; margin-bottom: 18px; height: 2px; background: rgba(255,212,59,0.55);
}}
.sub {{
  font-size: 27px; font-weight: 700; color: rgba(242,246,252,0.96); letter-spacing: -0.025em;
}}
.bot-pill {{
  background: rgba(8,11,18,0.88);
  border-top: 1px solid rgba(255,212,59,0.45);
  border-bottom: 1px solid rgba(255,212,59,0.45);
  padding: 24px 30px; border-radius: 12px;
  display: flex; justify-content: space-between; align-items: center;
}}
.bot-l {{ font-size: 24px; font-weight: 700; color: #F8FAFC; letter-spacing: -0.02em; }}
.bot-r {{ font-size: 25px; font-weight: 900; color: #FFD43B; letter-spacing: -0.02em; }}
.endcard {{ background: #ECE8E1; color: #0B101B; }}
.end-inner {{ top: 340px; bottom: 330px; }}
.end-kicker {{ font-size: 20px; font-weight: 800; color: #64748B; letter-spacing: 0.04em; }}
.end-rule {{ margin-top: 16px; height: 2px; background: #0B101B; }}
.end-brand {{ margin-top: 40px; font-size: 68px; font-weight: 900; letter-spacing: -0.045em; color: #0B101B; }}
.end-sub {{ margin-top: 12px; font-size: 44px; font-weight: 900; letter-spacing: -0.035em; color: #DF1E42; }}
.white-card {{
  margin-top: 38px; background: #FFFFFF; border: 1.5px solid #CBD5E1; border-radius: 18px;
  padding: 36px 38px; display: flex; flex-direction: column; gap: 26px;
}}
.b-item {{
  display: flex; align-items: center; gap: 18px;
  font-size: 28px; font-weight: 800; color: #0F172A; letter-spacing: -0.025em;
}}
.dot {{ width: 16px; height: 16px; border-radius: 50%; background: #DF1E42; flex-shrink: 0; }}
.addr-card {{
  background: #0B101B; color: #FFFFFF; border-radius: 20px; padding: 34px 38px;
}}
.addr-main {{ font-size: 27px; font-weight: 800; letter-spacing: -0.02em; color: #FFFFFF; }}
.addr-sub {{ margin-top: 10px; font-size: 23px; font-weight: 600; color: #CBD5E1; letter-spacing: -0.02em; }}
.addr-div {{ margin: 22px 0; height: 1px; background: rgba(255,255,255,0.16); }}
.addr-tel-row {{ display: flex; justify-content: space-between; align-items: center; }}
.tel-lbl {{ font-size: 24px; font-weight: 700; color: #FFD43B; }}
.tel-num {{ font-family: 'Inter Display', 'Inter', sans-serif; font-size: 38px; font-weight: 900; color: #FFD43B; letter-spacing: -0.02em; }}
</style></head><body>
<div class="sheet">{panels_html}{endcard_html}</div>
</body></html>"""


def build_sub_reel_overlays_html() -> str:
    cuts = [
        {
            "tag": "공식 가전구독 · 01",
            "eyebrow": "연말에 수백만 원 목돈 깨기 아깝다면",
            "l1": "큰 목돈 깨지 마세요",
            "l2": "초기 0원 새 가전 구독",
            "sub": "냉장고 · 세탁건조기 · 로봇청소기 초기 구매비용 0원",
            "bot_l": "사는 것 vs 구독, 우리 집엔 뭐가 더 유리할까?",
            "bot_r": "10초 진단 ›",
        },
        {
            "tag": "공식 가전구독 · 02",
            "eyebrow": "설치 후 관리 걱정까지 한 번에 해결",
            "l1": "최대 5년 무상 A/S",
            "l2": "전문가 방문케어 포함",
            "sub": "정기 분해세척 · 소모품 배송까지 공식 올케어 서비스",
            "bot_l": "고장 수리비 · 청소 번거로움 없이 새것처럼 유지",
            "bot_r": "케어 혜택 보기 ›",
        },
        {
            "tag": "공식 가전구독 · 03",
            "eyebrow": "복잡한 계산 없이 내 품목만 쏙",
            "l1": "우리 집 조건에",
            "l2": "유리한지 10초 체크",
            "sub": "권유 전화 부담 없이 카톡·문자로 월 체감가 비교표 발송",
            "bot_l": "약정(36~60개월) · 제휴카드 실적 충족 시 추가 혜택",
            "bot_r": "비교표 받기 ›",
        },
    ]
    panels_html = ""
    for c in cuts:
        panels_html += f"""
        <div class="panel light-cut">
          <div class="safe-box">
            <div>
              <div class="top-row">
                <span>LOTTE HIMART 경기광주점</span>
                <span class="crimson">{c['tag']}</span>
              </div>
              <div class="eyebrow">{c['eyebrow']}</div>
              <div class="headline">{c['l1']}<br><span class="crimson">{c['l2']}</span></div>
              <div class="rule-crimson"></div>
              <div class="sub">{c['sub']}</div>
            </div>
            <div class="bot-pill">
              <span class="bot-l">{c['bot_l']}</span>
              <span class="bot-r">{c['bot_r']}</span>
            </div>
          </div>
        </div>
        """

    endcard_html = """
    <div class="panel endcard">
      <div class="safe-box end-inner">
        <div>
          <div class="end-kicker">LOTTE HIMART OFFICIAL SHOWROOM</div>
          <div class="end-rule"></div>
          <div class="end-brand">롯데하이마트 경기광주점</div>
          <div class="end-sub">초기 0원 가전구독 비교표 신청</div>
          <div class="white-card">
            <div class="b-item"><span class="dot"></span>초기 구매 목돈 0원 · 최대 5년 무상 A/S 포함</div>
            <div class="b-item"><span class="dot"></span>제휴카드 유무별 투명한 월 체감가 비교표 발송</div>
            <div class="b-item"><span class="dot"></span>중도 해지 시 잔여 기간별 위약금 · 회수비 발생 안내</div>
          </div>
        </div>
        <div class="addr-card">
          <div class="addr-main">경기도 광주시 이배재로 8 (탄벌동)</div>
          <div class="addr-sub">대형 프리미엄 쇼룸 · 전용 무료주차 완비</div>
          <div class="addr-div"></div>
          <div class="addr-tel-row">
            <span class="tel-lbl">상담·예약 문의</span>
            <span class="tel-num">031-767-1044</span>
          </div>
        </div>
      </div>
    </div>
    """

    return f"""<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">{GFONTS_LINK}<style>
{FONT_CSS}
html, body {{ background: transparent; width: 4320px; height: 1920px; }}
.sheet {{ display: flex; width: 4320px; height: 1920px; background: transparent; }}
.panel {{ width: 1080px; height: 1920px; position: relative; flex-shrink: 0; }}
.light-cut {{
  background: linear-gradient(180deg,
    rgba(246,243,237,0.96) 0%,
    rgba(246,243,237,0.88) 38%,
    rgba(246,243,237,0.08) 60%,
    rgba(11,16,27,0.42) 100%);
  color: #0B101B;
}}
.safe-box {{
  position: absolute; top: 300px; bottom: 320px; left: 88px; right: 88px;
  display: flex; flex-direction: column; justify-content: space-between;
}}
.top-row {{
  display: flex; justify-content: space-between; align-items: center;
  padding-bottom: 18px; border-bottom: 1.5px solid rgba(11,16,27,0.22);
  font-size: 21px; font-weight: 800; letter-spacing: -0.02em; color: #0B101B;
}}
.crimson {{ color: #DF1E42; }}
.eyebrow {{
  margin-top: 32px; color: #DF1E42; font-size: 28px; font-weight: 800; letter-spacing: -0.03em;
}}
.headline {{
  margin-top: 16px; font-size: 78px; font-weight: 900; line-height: 1.15;
  letter-spacing: -0.045em; color: #0B101B;
}}
.rule-crimson {{
  margin-top: 22px; margin-bottom: 18px; height: 2px; background: rgba(223,30,66,0.48);
}}
.sub {{
  font-size: 27px; font-weight: 700; color: #1E293B; letter-spacing: -0.025em;
}}
.bot-pill {{
  background: #0B101B;
  padding: 24px 30px; border-radius: 12px;
  display: flex; justify-content: space-between; align-items: center;
  box-shadow: 0 10px 28px rgba(0,0,0,0.22);
}}
.bot-l {{ font-size: 23px; font-weight: 700; color: #F8FAFC; letter-spacing: -0.02em; }}
.bot-r {{ font-size: 25px; font-weight: 900; color: #FB3758; letter-spacing: -0.02em; }}
.endcard {{ background: #ECE8E1; color: #0B101B; }}
.end-inner {{ top: 340px; bottom: 330px; }}
.end-kicker {{ font-size: 20px; font-weight: 800; color: #64748B; letter-spacing: 0.04em; }}
.end-rule {{ margin-top: 16px; height: 2px; background: #0B101B; }}
.end-brand {{ margin-top: 40px; font-size: 68px; font-weight: 900; letter-spacing: -0.045em; color: #0B101B; }}
.end-sub {{ margin-top: 12px; font-size: 44px; font-weight: 900; letter-spacing: -0.035em; color: #DF1E42; }}
.white-card {{
  margin-top: 38px; background: #FFFFFF; border: 1.5px solid #CBD5E1; border-radius: 18px;
  padding: 36px 38px; display: flex; flex-direction: column; gap: 26px;
}}
.b-item {{
  display: flex; align-items: center; gap: 18px;
  font-size: 27px; font-weight: 800; color: #0F172A; letter-spacing: -0.025em;
}}
.dot {{ width: 16px; height: 16px; border-radius: 50%; background: #DF1E42; flex-shrink: 0; }}
.addr-card {{
  background: #0B101B; color: #FFFFFF; border-radius: 20px; padding: 34px 38px;
}}
.addr-main {{ font-size: 27px; font-weight: 800; letter-spacing: -0.02em; color: #FFFFFF; }}
.addr-sub {{ margin-top: 10px; font-size: 23px; font-weight: 600; color: #CBD5E1; letter-spacing: -0.02em; }}
.addr-div {{ margin: 22px 0; height: 1px; background: rgba(255,255,255,0.16); }}
.addr-tel-row {{ display: flex; justify-content: space-between; align-items: center; }}
.tel-lbl {{ font-size: 24px; font-weight: 700; color: #FFD43B; }}
.tel-num {{ font-family: 'Inter Display', 'Inter', sans-serif; font-size: 38px; font-weight: 900; color: #FFD43B; letter-spacing: -0.02em; }}
</style></head><body>
<div class="sheet">{panels_html}{endcard_html}</div>
</body></html>"""


def render_html_to_png(page, html_str: str, vw: int, vh: int, out_png: Path, tmp_dir: Path, transparent: bool = False) -> None:
    page.set_viewport_size({"width": vw, "height": vh})
    page.set_content(html_str, wait_until="networkidle")
    page.evaluate("() => document.fonts ? document.fonts.ready : Promise.resolve()")
    page.wait_for_timeout(120)
    tmp_2x = tmp_dir / f"_tmp_2x_{out_png.name}"
    page.screenshot(path=str(tmp_2x), omit_background=transparent, full_page=False)
    im = Image.open(tmp_2x).convert("RGBA" if transparent else "RGB")
    if im.size != (vw, vh):
        im = im.resize((vw, vh), Image.Resampling.LANCZOS)
    im.save(out_png, format="PNG", optimize=True)
    tmp_2x.unlink(missing_ok=True)


def ease_out_cubic(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 1.0 - (1.0 - x) ** 3


def prepare_plate(bg_path: Path, dark_cinema: bool) -> np.ndarray:
    im = Image.open(bg_path).convert("RGB")
    sw, sh = im.size
    target_w, target_h = int(W * 1.24), int(H * 1.24)
    scale = max(target_w / sw, target_h / sh)
    nw, nh = int(round(sw * scale)), int(round(sh * scale))
    im_resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    x0 = (nw - target_w) // 2
    y0 = (nh - target_h) // 2
    cropped = np.array(im_resized.crop((x0, y0, x0 + target_w, y0 + target_h)), dtype=np.float32)
    if dark_cinema:
        yy = np.linspace(0.0, 1.0, target_h, dtype=np.float32)[:, None, None]
        scrim = np.where(yy < 0.32, 0.42 + 0.58 * (yy / 0.32), 1.0)
        scrim = np.where(yy > 0.65, scrim * (1.0 - 0.50 * ((yy - 0.65) / 0.35)), scrim)
        return np.clip(cropped * 0.72 * scrim, 0, 255).astype(np.uint8)
    return np.clip(cropped * 1.02, 0, 255).astype(np.uint8)


def camera_ken_burns(img_rgb: np.ndarray, p: float, z0: float, z1: float, dx0: float, dx1: float, dy0: float, dy1: float) -> np.ndarray:
    sh, sw = img_rgb.shape[:2]
    z = z0 + (z1 - z0) * p
    cx = sw * 0.5 + (dx0 + (dx1 - dx0) * p)
    cy = sh * 0.5 + (dy0 + (dy1 - dy0) * p)
    hw, hh = (W * 0.5) / z, (H * 0.5) / z
    src_pts = np.float32([[cx - hw, cy - hh], [cx + hw, cy - hh], [cx - hw, cy + hh]])
    dst_pts = np.float32([[0, 0], [W, 0], [0, H]])
    mat = cv2.getAffineTransform(src_pts, dst_pts)
    return cv2.warpAffine(img_rgb, mat, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)


def alpha_composite_shift(dst_rgb: np.ndarray, ov_rgba: np.ndarray, opacity: float = 1.0, shift_y: int = 0) -> np.ndarray:
    if opacity <= 0.0:
        return dst_rgb
    if shift_y > 0:
        shifted = np.zeros_like(ov_rgba)
        shifted[shift_y:, :, :] = ov_rgba[: H - shift_y, :, :]
        ov_use = shifted
    else:
        ov_use = ov_rgba
    a = (ov_use[:, :, 3:4].astype(np.float32) / 255.0) * opacity
    src = ov_use[:, :, :3].astype(np.float32)
    out = dst_rgb.astype(np.float32) * (1.0 - a) + src * a
    return np.clip(out, 0, 255).astype(np.uint8)


def render_uhd_reel(
    bg_jpg: Path,
    overlays_png: Path,
    audio_wav: Path,
    cuts: List[float],
    accent_bgr: Tuple[int, int, int],
    dark_cinema: bool,
    out_mp4: Path,
) -> None:
    cut_windows = [(cuts[i], cuts[i + 1]) for i in range(len(cuts) - 1)]
    bg_plate = prepare_plate(bg_jpg, dark_cinema=dark_cinema)
    ovs_sheet = Image.open(overlays_png).convert("RGBA")
    overlays = [np.array(ovs_sheet.crop((idx * W, 0, (idx + 1) * W, H)), dtype=np.uint8) for idx in range(4)]

    total_dur = cut_windows[-1][1]
    total_frames = int(round(total_dur * FPS))
    rng = np.random.default_rng(20261202)
    grain_bank = [rng.normal(0.0, 1.8, (H, W, 3)).astype(np.int16) for _ in range(16)]

    ffmpeg_cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-i", str(audio_wav),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "libx264", "-preset", "fast", "-crf", "14",
        "-profile:v", "high", "-level", "4.2",
        "-b:v", "7200k", "-minrate", "5200k", "-maxrate", "8500k", "-bufsize", "17000k",
        "-g", "60", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-shortest", "-movflags", "+faststart",
        str(out_mp4),
    ]
    proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    cam_presets = [
        (1.02, 1.13, -18.0, 14.0, 10.0, -14.0),
        (1.13, 1.03, 16.0, -14.0, -12.0, 12.0),
        (1.03, 1.14, -12.0, 12.0, 14.0, -14.0),
    ]

    for f_idx in range(total_frames):
        t = f_idx / FPS
        c_idx = len(cut_windows) - 1
        for i, (t0, t1) in enumerate(cut_windows):
            if t < t1 or i == len(cut_windows) - 1:
                c_idx = i
                break
        t0, t1 = cut_windows[c_idx]
        local_t = t - t0
        p = max(0.0, min(1.0, local_t / max(0.001, t1 - t0)))

        if c_idx < 3:
            z0, z1, dx0, dx1, dy0, dy1 = cam_presets[c_idx]
            base = camera_ken_burns(bg_plate, p, z0, z1, dx0, dx1, dy0, dy1)
            ep = ease_out_cubic(min(1.0, local_t / 0.22))
            dy_shift = int(round((1.0 - ep) * 22))
            comp = alpha_composite_shift(base, overlays[c_idx], ep, dy_shift)
            bgr = cv2.cvtColor(comp, cv2.COLOR_RGB2BGR)
        else:
            endcard_rgb = overlays[3][:, :, :3]
            if local_t < 0.24:
                z0, z1, dx0, dx1, dy0, dy1 = cam_presets[2]
                prev_base = camera_ken_burns(bg_plate, 1.0, z0, z1, dx0, dx1, dy0, dy1)
                prev_comp = alpha_composite_shift(prev_base, overlays[2], 1.0, 0)
                w_mix = ease_out_cubic(local_t / 0.24)
                blended = (prev_comp.astype(np.float32) * (1.0 - w_mix) + endcard_rgb.astype(np.float32) * w_mix).astype(np.uint8)
                bgr = cv2.cvtColor(blended, cv2.COLOR_RGB2BGR)
            else:
                bgr = cv2.cvtColor(endcard_rgb, cv2.COLOR_RGB2BGR)

        prog_w = int(round((t / total_dur) * (W - 176)))
        if prog_w > 4:
            cv2.line(bgr, (88, 282), (88 + prog_w, 282), accent_bgr, 4, cv2.LINE_AA)

        gr = grain_bank[f_idx & 15]
        bgr = np.clip(bgr.astype(np.int16) + gr, 0, 255).astype(np.uint8)
        proc.stdin.write(bgr.tobytes())

    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg failed with {rc}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--main-bg", required=True)
    ap.add_argument("--sub-bg", required=True)
    ap.add_argument("--main-audio-src", required=True)
    ap.add_argument("--sub-audio-src", required=True)
    args = ap.parse_args()

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    tmp_dir = Path(tempfile.mkdtemp(prefix="dec2026_clean_v3_"))

    main_wav = tmp_dir / "main_mix.wav"
    sub_wav = tmp_dir / "sub_mix.wav"
    for src_mp4, dst_wav in [(args.main_audio_src, main_wav), (args.sub_audio_src, sub_wav)]:
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(src_mp4), "-vn", "-acodec", "pcm_s24le", "-ar", "48000", "-ac", "2", str(dst_wav)],
            check=True,
        )

    main_bg_uri = file_to_data_uri(Path(args.main_bg), "image/jpeg")

    p_m01 = out_dir / "dec2026_main_img1_clean_4x5.png"
    p_m02 = out_dir / "dec2026_main_img2_clean_4x5.png"
    p_cov = out_dir / "dec2026_main_cover_clean_9x16.png"
    ov_main = tmp_dir / "ov_main.png"
    ov_sub = tmp_dir / "ov_sub.png"

    chrome_bin = (
        shutil.which("google-chrome")
        or shutil.which("google-chrome-stable")
        or shutil.which("chromium")
        or shutil.which("chromium-browser")
    )
    if not chrome_bin:
        subprocess.run([sys.executable, "-m", "playwright", "install", "chromium"], check=True)

    with sync_playwright() as pw:
        launch_kwargs = {"args": ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"]}
        if chrome_bin:
            launch_kwargs["executable_path"] = chrome_bin
        browser = pw.chromium.launch(**launch_kwargs)
        ctx = browser.new_context(device_scale_factor=2)
        page = ctx.new_page()

        render_html_to_png(page, build_main_01_html(main_bg_uri), 1080, 1350, p_m01, tmp_dir, transparent=False)
        render_html_to_png(page, build_main_02_html(), 1080, 1350, p_m02, tmp_dir, transparent=False)
        render_html_to_png(page, build_main_03_cover_html(main_bg_uri), 1080, 1920, p_cov, tmp_dir, transparent=False)
        render_html_to_png(page, build_main_reel_overlays_html(), 4320, 1920, ov_main, tmp_dir, transparent=True)
        render_html_to_png(page, build_sub_reel_overlays_html(), 4320, 1920, ov_sub, tmp_dir, transparent=True)
        browser.close()

    shutil.copy2(p_m01, out_dir / "dec2026_main_img1_4x5.png")
    shutil.copy2(p_m02, out_dir / "dec2026_main_img2_4x5.png")
    shutil.copy2(p_cov, out_dir / "dec2026_main_cover_9x16.png")

    p_main_mp4 = out_dir / "dec2026_main_reel_clean_uhd_60fps.mp4"
    p_sub_mp4 = out_dir / "dec2026_sub_reel_clean_uhd_60fps.mp4"

    render_uhd_reel(
        bg_jpg=Path(args.main_bg),
        overlays_png=ov_main,
        audio_wav=main_wav,
        cuts=[0.0, 3.274, 7.50, 10.774, 14.80],
        accent_bgr=(59, 212, 255),
        dark_cinema=True,
        out_mp4=p_main_mp4,
    )
    render_uhd_reel(
        bg_jpg=Path(args.sub_bg),
        overlays_png=ov_sub,
        audio_wav=sub_wav,
        cuts=[0.0, 3.40, 7.245, 11.215, 14.80],
        accent_bgr=(66, 30, 223),
        dark_cinema=False,
        out_mp4=p_sub_mp4,
    )

    for alias in ("dec2026_main_reel_bgm02_uhd_60fps.mp4", "dec2026_main_reel_uhd_60fps.mp4"):
        shutil.copy2(p_main_mp4, out_dir / alias)
    for alias in ("dec2026_sub_reel_bgm04_uhd_60fps.mp4", "dec2026_sub_reel_uhd_60fps.mp4"):
        shutil.copy2(p_sub_mp4, out_dir / alias)

    manifest = {}
    for p in [p_m01, p_m02, p_cov, p_main_mp4, p_sub_mp4]:
        b = p.read_bytes()
        manifest[p.name] = {"bytes": len(b), "sha256": hashlib.sha256(b).hexdigest()}

    (out_dir / "dec2026_clean_v3_status.json").write_text(
        json.dumps(
            {
                "ok": True,
                "version": "v3-abdong-purged-lyria35-zero-vocal",
                "assets": manifest,
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    shutil.rmtree(tmp_dir, ignore_errors=True)
    print("Published clean v3 Dec 2026 Meta Ads assets:", json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
